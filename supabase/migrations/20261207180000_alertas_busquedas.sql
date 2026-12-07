-- Job alerts (armadodecv.com/empleos#alertas): people pick the job pages (rubros) and a zone, get a welcome email with
-- today's openings and then, at most once a week, an email with the new ones. Sent by the job-alerts function.

create table if not exists public.job_alerts (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 2 and 80),
  email text not null unique check (char_length(email) <= 120 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone text check (phone is null or phone ~ '^[0-9]{10}$'),
  topics text[] not null default '{}',
  zone text check (zone is null or zone in ('CABA', 'GBA Norte', 'GBA Oeste', 'GBA Sur', 'Interior')),
  source text,
  unsubscribe_token uuid not null unique default gen_random_uuid(),
  unsubscribed_at timestamptz,
  welcome_sent_at timestamptz,
  last_sent_at timestamptz,
  -- Last weekly check (with or without new openings): the next one is due 6 days and a half later.
  checked_at timestamptz,
  sent_count integer not null default 0,
  contacted_at timestamptz
);
comment on table public.job_alerts is 'Alertas de búsquedas: quién se anotó, qué rubros (slugs de /empleos) y qué zona. Mail de bienvenida y después uno por semana como máximo, solo si hay búsquedas nuevas.';
alter table public.job_alerts enable row level security;
drop policy if exists "Admin gestiona las alertas" on public.job_alerts;
create policy "Admin gestiona las alertas" on public.job_alerts for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- Every opening the alerts have seen, to know which ones are new. Filled by job-alerts from armadodecv.com/api/empleos.
create table if not exists public.job_openings (
  url text primary key,
  slug text not null,
  title text not null,
  place text not null default '',
  detail text not null default '',
  zone text,
  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now()
);
create index if not exists job_openings_first_seen on public.job_openings (first_seen_at);
alter table public.job_openings enable row level security;
drop policy if exists "Admin ve las búsquedas" on public.job_openings;
create policy "Admin ve las búsquedas" on public.job_openings for select to authenticated using ((select public.is_admin()));

-- Signs someone up (or updates their rubros and zone if the email is already there, and signs them up again if they had
-- left). Returns new = true the first time, so the page can tell "te anotaste" from "actualicé tus alertas".
create or replace function public.job_alert_subscribe(p_name text, p_email text, p_topics text[], p_zone text default null, p_phone text default null, p_source text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_name text := btrim(coalesce(p_name, ''));
  v_email text := lower(btrim(coalesce(p_email, '')));
  v_phone text := nullif(right(regexp_replace(coalesce(p_phone, ''), '\D', '', 'g'), 10), '');
  v_topics text[] := array(select distinct topic from unnest(coalesce(p_topics, '{}')) topic where topic ~ '^[a-z]{2,20}$' limit 20);
  v_zone text := case when p_zone in ('CABA', 'GBA Norte', 'GBA Oeste', 'GBA Sur', 'Interior') then p_zone end;
  v_source text := left(case when p_source ~ '^[a-z0-9-]{1,30}$' then p_source end, 30);
  v_existing uuid;
begin
  if char_length(v_name) < 2 or char_length(v_name) > 80 then raise exception 'Escribí tu nombre'; end if;
  if char_length(v_email) > 120 or v_email !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'Revisá tu mail'; end if;
  if v_phone is not null and v_phone !~ '^[0-9]{10}$' then raise exception 'Revisá el número de WhatsApp'; end if;
  if cardinality(v_topics) = 0 then raise exception 'Elegí al menos un rubro'; end if;
  select id into v_existing from public.job_alerts where email = v_email;
  if v_existing is not null then
    update public.job_alerts set name = v_name, topics = v_topics, zone = v_zone, phone = coalesce(v_phone, phone), unsubscribed_at = null
     where id = v_existing;
    return jsonb_build_object('new', false);
  end if;
  -- Anti-flood: no more than 200 sign-ups per hour in total.
  if (select count(*) from public.job_alerts where created_at > now() - interval '1 hour') >= 200 then
    raise exception 'Hay mucha gente anotándose. Probá en unos minutos.';
  end if;
  insert into public.job_alerts (name, email, phone, topics, zone, source) values (v_name, v_email, v_phone, v_topics, v_zone, v_source);
  return jsonb_build_object('new', true);
end $$;
revoke execute on function public.job_alert_subscribe(text, text, text[], text, text, text) from public;
grant execute on function public.job_alert_subscribe(text, text, text[], text, text, text) to anon, authenticated;

-- "No quiero recibir más búsquedas": the link at the bottom of each alert email.
create or replace function public.job_alert_unsubscribe(p_token uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  update public.job_alerts set unsubscribed_at = coalesce(unsubscribed_at, now()) where unsubscribe_token = p_token;
  return found;
end $$;
revoke execute on function public.job_alert_unsubscribe(uuid) from public;
grant execute on function public.job_alert_unsubscribe(uuid) to anon, authenticated;

-- Every 15 minutes: the welcome emails right away and the weekly ones when they are due (the function only sends
-- between 9 and 21, Argentina time, and reads the openings at most every 6 hours).
select cron.unschedule('job-alerts') where exists (select 1 from cron.job where jobname = 'job-alerts');
select cron.schedule('job-alerts', '*/15 * * * *', $$
  select net.http_post(
    url := 'https://wdcijkjmdfypltbafdol.supabase.co/functions/v1/job-alerts',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-key', (select decrypted_secret from vault.decrypted_secrets where name = 'cron_key')),
    body := '{}'::jsonb
  )
$$);
