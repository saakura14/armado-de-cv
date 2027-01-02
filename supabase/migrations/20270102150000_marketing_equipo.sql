-- "Marketing" in Vale's panel: a daily report per area, proposals she decides on, and the content calendar.
-- Three hands write here: the daily check below (plain SQL, always runs), the scheduled Claude agents, and Vale.

create table public.marketing_reports (
  day date not null,
  agent text not null check (agent in ('resumen', 'ventas', 'presupuesto', 'contenido', 'calendario', 'comunidad', 'avisos')),
  status text not null default 'bien' check (status in ('bien', 'atencion', 'urgente')),
  headline text not null check (length(headline) between 1 and 300),
  points text[] not null default '{}',
  -- 'control': written by marketing_daily_check; 'agente': by a Claude agent, which the check never overwrites.
  source text not null default 'agente' check (source in ('control', 'agente')),
  updated_at timestamptz not null default now(),
  primary key (day, agent)
);

create table public.marketing_tasks (
  id uuid primary key default gen_random_uuid(),
  agent text not null check (agent in ('resumen', 'ventas', 'presupuesto', 'contenido', 'calendario', 'comunidad', 'avisos')),
  asked_by text not null default 'agente' check (asked_by in ('agente', 'vale')),
  title text not null check (length(title) between 1 and 200),
  detail text not null default '',
  urgent boolean not null default false,
  due_on date,
  -- agente: propuesta -> aprobada / rechazada -> hecha. vale: pedido -> respondido -> hecha.
  status text not null check (status in ('propuesta', 'aprobada', 'rechazada', 'pedido', 'respondido', 'hecha')),
  answer text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index marketing_tasks_status_idx on public.marketing_tasks (status, created_at desc);

create table public.marketing_calendar (
  id uuid primary key default gen_random_uuid(),
  day date not null,
  at time,
  format text not null default 'carrusel' check (format in ('carrusel', 'reel', 'historia', 'foto', 'anuncio', 'mail', 'otro')),
  title text not null check (length(title) between 1 and 200),
  body text not null default '',
  link text check (link is null or link ~ '^https?://'),
  status text not null default 'idea' check (status in ('idea', 'para_aprobar', 'aprobada', 'programada', 'publicada', 'descartada')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index marketing_calendar_day_idx on public.marketing_calendar (day);

alter table public.marketing_reports enable row level security;
alter table public.marketing_tasks enable row level security;
alter table public.marketing_calendar enable row level security;
revoke all on public.marketing_reports, public.marketing_tasks, public.marketing_calendar from anon, authenticated;
grant select on public.marketing_reports to authenticated;
grant select, insert, update, delete on public.marketing_tasks, public.marketing_calendar to authenticated;
create policy "marketing reports admin" on public.marketing_reports for select to authenticated using ((select public.is_admin()));
create policy "marketing tasks admin" on public.marketing_tasks for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "marketing calendar admin" on public.marketing_calendar for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
alter publication supabase_realtime add table public.marketing_reports, public.marketing_tasks, public.marketing_calendar;

-- The numbers, live: sales, ads, Meta's limit and balance, the web and the calendar. Argentine days.
create or replace function public.marketing_pulse()
returns jsonb language plpgsql stable security definer set search_path to '' as $$
declare
  v_today date := (now() at time zone 'America/Argentina/Buenos_Aires')::date;
  v_goal public.savings_goal;
  v_spend_to date;
  v_result jsonb;
begin
  if auth.uid() is not null and not public.is_admin() then raise exception 'No autorizado'; end if;
  select * into v_goal from public.savings_goal where id = 1;
  -- Meta's spend is loaded a day late: the cost per sale compares the same seven days on both sides.
  select max(day) into v_spend_to from public.ad_spend where day < v_today;
  with paid as (
    select (paid_at at time zone 'America/Argentina/Buenos_Aires')::date as day, total, origin, paid_at
    from public.orders where number < 90000 and status <> 'cancelled' and paid_at is not null
  ), ads as (
    select coalesce(sum(spend), 0) as spend, coalesce(sum(conversations), 0) as conversations
    from public.ad_spend where day between v_spend_to - 6 and v_spend_to
  )
  select jsonb_build_object(
    'today', v_today,
    'sales', jsonb_build_object(
      'today', (select count(*) from paid where day = v_today), 'today_total', (select coalesce(sum(total), 0) from paid where day = v_today),
      'yesterday', (select count(*) from paid where day = v_today - 1), 'yesterday_total', (select coalesce(sum(total), 0) from paid where day = v_today - 1),
      -- The last seven full days against the seven before.
      'week', (select count(*) from paid where day between v_today - 7 and v_today - 1), 'week_total', (select coalesce(sum(total), 0) from paid where day between v_today - 7 and v_today - 1),
      'before', (select count(*) from paid where day between v_today - 14 and v_today - 8), 'before_total', (select coalesce(sum(total), 0) from paid where day between v_today - 14 and v_today - 8),
      'last_at', (select max(paid_at) from paid),
      'unpaid', (select count(*) from public.orders where number < 90000 and status = 'pending_payment' and created_at < now() - interval '1 day'),
      'days', (select jsonb_agg(jsonb_build_object('day', d::date, 'sales', (select count(*) from paid where day = d::date), 'total', (select coalesce(sum(total), 0) from paid where day = d::date), 'spend', (select sum(spend) from public.ad_spend a where a.day = d::date)) order by d) from generate_series(v_today - 13, v_today, interval '1 day') d)
    ),
    'ads', (select jsonb_build_object(
      'from', v_spend_to - 6, 'to', v_spend_to, 'spend', spend, 'conversations', conversations,
      'sales', (select count(*) from paid where origin = 'anuncio' and day between v_spend_to - 6 and v_spend_to),
      'per_day', (select coalesce(sum(daily_budget), 0) from public.ad_campaigns where status = 'ACTIVE'),
      'target_per_sale', v_goal.target_per_sale_usd,
      'usd', (select ars_per_usd from public.fx_rates order by day desc limit 1)) from ads),
    'meta', jsonb_build_object(
      'limit', (v_goal.meta_status #>> '{limit,limit}')::numeric, 'left', (v_goal.meta_status #>> '{limit,left}')::numeric,
      'balance', (v_goal.meta_status #>> '{balance,balance}')::numeric, 'charge_at', (v_goal.meta_status #>> '{balance,threshold}')::numeric,
      'alert', v_goal.balance_alert_usd, 'declined', v_goal.meta_declined_usd, 'at', v_goal.meta_status_at),
    'site', jsonb_build_object(
      'week', (select coalesce(sum(visits), 0) from public.site_visits where day between v_today - 7 and v_today - 1),
      'before', (select coalesce(sum(visits), 0) from public.site_visits where day between v_today - 14 and v_today - 8),
      'whatsapp', (select coalesce(sum(count), 0) from public.site_events where event = 'whatsapp' and day between v_today - 7 and v_today - 1)),
    'calendar', jsonb_build_object(
      'next', (select to_jsonb(c) - 'body' from public.marketing_calendar c where c.status = 'programada' and c.day + coalesce(c.at, '23:59'::time) >= (now() at time zone 'America/Argentina/Buenos_Aires') order by c.day, c.at limit 1),
      'empty', (select count(*) from generate_series(v_today, v_today + 6, interval '1 day') d where not exists (select 1 from public.marketing_calendar c where c.day = d::date and c.status in ('aprobada', 'programada', 'publicada') and c.format <> 'historia')),
      'to_approve', (select count(*) from public.marketing_calendar where status = 'para_aprobar' and day >= v_today)),
    'pending', (select count(*) from public.marketing_tasks where status = 'propuesta')
  ) into v_result;
  return v_result;
end $$;
revoke execute on function public.marketing_pulse() from public, anon;
grant execute on function public.marketing_pulse() to authenticated;

-- The daily check: reads the numbers and writes the report of each area. It needs nobody: the agents add to it when they run.
create or replace function public.marketing_daily_check()
returns void language plpgsql security definer set search_path to '' as $$
declare
  p jsonb := public.marketing_pulse();
  v_day date := (p ->> 'today')::date;
  v_week numeric := (p #>> '{sales,week_total}')::numeric;
  v_before numeric := (p #>> '{sales,before_total}')::numeric;
  v_since numeric := extract(epoch from now() - (p #>> '{sales,last_at}')::timestamptz) / 3600;
  v_spend numeric := (p #>> '{ads,spend}')::numeric;
  v_ad_sales numeric := (p #>> '{ads,sales}')::numeric;
  v_target numeric := (p #>> '{ads,target_per_sale}')::numeric;
  v_cost numeric := round((p #>> '{ads,spend}')::numeric / nullif((p #>> '{ads,sales}')::numeric, 0), 2);
  v_left numeric := (p #>> '{meta,left}')::numeric;
  v_per_day numeric := nullif((p #>> '{ads,per_day}')::numeric, 0);
  v_balance numeric := (p #>> '{meta,balance}')::numeric;
  v_empty integer := (p #>> '{calendar,empty}')::integer;
  v_old integer := v_day - (p #>> '{ads,to}')::date;
  v_warnings text[] := '{}';
  v_ads text := 'bien';
  v_ads_line text;
  v_sales text;
  v_pesos constant text := 'FM999G999G999';
  r record;
begin
  -- Ads and money with Meta.
  if (p #>> '{meta,declined}') is not null then v_ads := 'urgente'; v_warnings := v_warnings || ('Meta rechazó el último cobro: pagalo en Facturación o se cortan los anuncios.')::text; end if;
  if v_left is not null and v_left <= 0 then v_ads := 'urgente'; v_warnings := v_warnings || ('Llegaste al límite de gasto de Meta: los anuncios están cortados hasta que lo restablezcas.')::text;
  elsif v_left is not null and v_per_day is not null and v_left < v_per_day * 3 then
    v_ads := case when v_ads = 'urgente' then v_ads else 'atencion' end;
    v_warnings := v_warnings || format('Quedan US$%s para el límite de Meta: a este ritmo los anuncios se cortan en %s días o menos.', round(v_left, 2), ceil(v_left / v_per_day))::text;
  end if;
  if v_balance is not null and v_balance >= (p #>> '{meta,alert}')::numeric - 15 then
    v_ads := case when v_ads = 'urgente' then v_ads else 'atencion' end;
    v_warnings := v_warnings || format('El saldo de Meta va por US$%s y te cobra solo al llegar a US$%s: tené los dólares en la tarjeta.', round(v_balance, 2), p #>> '{meta,charge_at}')::text;
  end if;
  if v_old > 3 then v_warnings := v_warnings || format('El gasto de Meta está cargado hasta hace %s días.', v_old)::text; end if;
  if v_spend > 0 and v_ad_sales = 0 then v_ads := 'urgente'; v_ads_line := format('Gastaste US$%s en 7 días y los anuncios no trajeron ventas.', round(v_spend, 2));
  elsif v_cost > v_target then v_ads := case when v_ads = 'urgente' then v_ads else 'atencion' end; v_ads_line := format('Cada venta por anuncios cuesta US$%s: más que los US$%s que te conviene pagar.', v_cost, v_target);
  elsif v_cost is not null then v_ads_line := format('Cada venta por anuncios cuesta US$%s, dentro de los US$%s que te conviene pagar.', v_cost, v_target);
  else v_ads_line := 'No hay gasto de anuncios cargado en los últimos días.'; end if;

  v_sales := case when v_since > 48 then 'urgente' when v_since > 24 or v_week < v_before * 0.8 then 'atencion' else 'bien' end;

  for r in
    select * from (values
      ('ventas', v_sales,
        case when v_since > 24 then format('Hace %s horas que no entra una venta.', floor(v_since)) else format('Ayer: %s por $%s.', case when (p #>> '{sales,yesterday}') = '1' then '1 venta' else (p #>> '{sales,yesterday}') || ' ventas' end, replace(to_char((p #>> '{sales,yesterday_total}')::numeric, v_pesos), ',', '.')) end,
        array[format('Últimos 7 días: %s ventas por $%s.', p #>> '{sales,week}', replace(to_char(v_week, v_pesos), ',', '.')),
              format('Los 7 anteriores: %s ventas por $%s.', p #>> '{sales,before}', replace(to_char(v_before, v_pesos), ',', '.')),
              case when (p #>> '{sales,unpaid}')::integer > 0 then format('%s sin pagar hace más de un día: recordales.', p #>> '{sales,unpaid}') end]),
      ('presupuesto', v_ads, v_ads_line,
        array[format('Del %s al %s: US$%s, %s conversaciones y %s ventas.', to_char((p #>> '{ads,from}')::date, 'FMDD/FMMM'), to_char((p #>> '{ads,to}')::date, 'FMDD/FMMM'), round(v_spend, 2), p #>> '{ads,conversations}', v_ad_sales),
              case when v_per_day is not null then format('Presupuesto activo: US$%s por día.', round(v_per_day)) end,
              case when v_left is not null then format('Quedan US$%s del límite de la cuenta.', round(v_left, 2)) end] || v_warnings),
      ('calendario', case when v_empty >= 6 then 'urgente' when v_empty >= 4 then 'atencion' else 'bien' end,
        case when v_empty = 0 then 'La semana está completa.' else format('%s de los próximos 7 días no tienen publicación.', v_empty) end,
        array[(select format('Próxima: %s, %s.', p #>> '{calendar,next,title}', to_char((p #>> '{calendar,next,day}')::date, 'FMDD/FMMM') || coalesce(' a las ' || left(p #>> '{calendar,next,at}', 5), '')) where p #>> '{calendar,next,title}' is not null),
              case when (p #>> '{calendar,to_approve}')::integer > 0 then format('%s para que las apruebes.', p #>> '{calendar,to_approve}') end]),
      ('avisos', case when cardinality(v_warnings) = 0 then 'bien' when v_ads = 'urgente' then 'urgente' else 'atencion' end,
        case cardinality(v_warnings) when 0 then 'Nada urgente para hoy.' when 1 then 'Hay 1 cosa para mirar.' else format('Hay %s cosas para mirar.', cardinality(v_warnings)) end, v_warnings)
    ) as t (agent, status, headline, points)
  loop
    insert into public.marketing_reports as old (day, agent, status, headline, points, source)
    -- Dollars with a decimal comma, as she reads them.
    values (v_day, r.agent, r.status, regexp_replace(r.headline, '(US\$\d+)\.(\d)', '\1,\2', 'g'),
      array(select regexp_replace(line, '(US\$\d+)\.(\d)', '\1,\2', 'g') from unnest(r.points) line where line is not null), 'control')
    on conflict (day, agent) do update set status = excluded.status, headline = excluded.headline, points = excluded.points, updated_at = now()
    where old.source = 'control';
  end loop;
end $$;
revoke execute on function public.marketing_daily_check() from public, anon, authenticated;

-- Every day: 7:40 the check; 9:15 one notification with the day's report (by then the agents have run).
select cron.schedule('marketing-control', '40 10 * * *', $$select public.marketing_daily_check()$$);
select cron.schedule('marketing-aviso', '15 12 * * *', $$
  select net.http_post(
    url := 'https://wdcijkjmdfypltbafdol.supabase.co/functions/v1/daily-digest',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-key', (select decrypted_secret from vault.decrypted_secrets where name = 'cron_key')),
    body := '{"marketing": true}'::jsonb
  )
$$);
