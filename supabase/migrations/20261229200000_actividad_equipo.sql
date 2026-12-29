-- What the team member does in the panel (only Vale reads it), the real time on screen, and the testimonial already asked for.

-- Real time with the panel on screen. A visit joins looks less than 20 minutes apart, so its length says nothing about it.
-- Null: visits from before this was measured.
alter table public.team_sessions
  add column screen_seconds integer,
  add column on_screen_since timestamptz;

-- The steps that tasks, messages and visits don't already record. "copio" is one row per text, updated while he copies it.
create table public.team_activity (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.team_members(id) on delete cascade,
  task_id uuid references public.team_tasks(id) on delete set null,
  kind text not null check (kind in ('abrio', 'copio', 'vista', 'chat', 'tutorial')),
  detail jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index team_activity_member_idx on public.team_activity (member_id, created_at desc);
create index team_activity_task_idx on public.team_activity (task_id);
alter table public.team_activity enable row level security;
revoke all on public.team_activity from anon, authenticated;
grant select on public.team_activity to authenticated;
create policy "team activity admin" on public.team_activity for select to authenticated using ((select public.is_admin()));
alter publication supabase_realtime add table public.team_activity;

-- Signals from the team screen: every minute while it is visible, and one when it is hidden or closed.
create or replace function public.team_heartbeat(p_leaving boolean default false)
returns void language plpgsql security definer set search_path to '' as $$
declare
  v_member uuid := public.my_team_member_id();
  v_visit public.team_sessions;
  v_silent boolean;
  v_seconds integer;
begin
  if v_member is null then return; end if;
  -- Two signals at the same moment (opening the app) must not open two visits.
  perform pg_advisory_xact_lock(hashtext(v_member::text));
  update public.team_sessions
  set ended_at = last_seen_at, on_screen_since = null,
      screen_seconds = case when on_screen_since is null then screen_seconds
        else coalesce(screen_seconds, 0) + greatest(extract(epoch from last_seen_at - on_screen_since)::integer, 0) end
  where member_id = v_member and ended_at is null and last_seen_at < now() - interval '20 minutes';

  select * into v_visit from public.team_sessions
  where member_id = v_member and coalesce(ended_at, last_seen_at) > now() - interval '20 minutes'
  order by started_at desc limit 1;

  if v_visit.id is null then
    if not p_leaving then
      insert into public.team_sessions (member_id, screen_seconds, on_screen_since) values (v_member, 0, now());
    end if;
    return;
  end if;

  -- More than 2.5 minutes without signals: the device slept, so the screen counts up to the last one.
  v_silent := v_visit.last_seen_at < now() - interval '150 seconds';
  v_seconds := case when v_visit.on_screen_since is null then 0
    else greatest(extract(epoch from (case when v_silent then v_visit.last_seen_at else now() end) - v_visit.on_screen_since)::integer, 0) end;

  if p_leaving then
    update public.team_sessions
    set last_seen_at = now(), ended_at = now(), on_screen_since = null, screen_seconds = coalesce(screen_seconds, 0) + v_seconds
    where id = v_visit.id;
  elsif v_visit.on_screen_since is null or v_silent then
    update public.team_sessions
    set last_seen_at = now(), ended_at = null, on_screen_since = now(), screen_seconds = coalesce(screen_seconds, 0) + v_seconds
    where id = v_visit.id;
  else
    update public.team_sessions set last_seen_at = now(), ended_at = null where id = v_visit.id;
  end if;
end $$;

-- A step of the team member: opened a CV again, looked at a section, the chat or the tutorial.
create function public.team_event(p_kind text, p_task uuid default null, p_view text default null)
returns void language plpgsql security definer set search_path to '' as $$
declare v_member uuid := public.my_team_member_id();
begin
  if v_member is null then return; end if;
  if p_kind not in ('abrio', 'vista', 'chat', 'tutorial') then raise exception 'Evento inválido'; end if;
  if p_task is not null and not exists (select 1 from public.team_tasks where id = p_task and member_id = v_member) then return; end if;
  -- The same step twice in a row (going back and forth) is one.
  if exists (select 1 from public.team_activity where member_id = v_member and kind = p_kind and task_id is not distinct from p_task
    and detail ->> 'view' is not distinct from left(p_view, 30) and created_at > now() - interval '2 minutes') then return; end if;
  -- Three months are enough to follow the work.
  delete from public.team_activity where member_id = v_member and created_at < now() - interval '90 days';
  insert into public.team_activity (member_id, task_id, kind, detail)
  values (v_member, p_task, p_kind, case when p_view is null then '{}'::jsonb else jsonb_build_object('view', left(p_view, 30)) end);
end $$;
revoke all on function public.team_event(text, uuid, text) from public, anon;
grant execute on function public.team_event(text, uuid, text) to authenticated;

-- How much of each text he copied: the task keeps the total and the activity when he copied each text.
create or replace function public.team_report_progress(p_task uuid, p_progress jsonb)
returns void language plpgsql security definer set search_path to '' as $$
declare
  v_member uuid := public.my_team_member_id();
  v_before jsonb;
  v_section text;
  v_parts jsonb;
  v_row uuid;
begin
  if v_member is null then raise exception 'Tu cuenta no está habilitada en el equipo'; end if;
  if jsonb_typeof(p_progress) <> 'object' or length(p_progress::text) > 500 then raise exception 'Avance inválido'; end if;
  select coalesce(progress, '{}'::jsonb) into v_before from public.team_tasks
  where id = p_task and member_id = v_member and status <> 'terminado' for update;
  if not found or v_before = p_progress then return; end if;
  update public.team_tasks set progress = p_progress, progress_at = now() where id = p_task;

  for v_section, v_parts in select key, value from jsonb_each(p_progress) loop
    if jsonb_typeof(v_parts) <> 'array' or v_parts -> 0 is not distinct from v_before -> v_section -> 0 or v_parts -> 0 = '0'::jsonb then continue; end if;
    select id into v_row from public.team_activity
    where task_id = p_task and kind = 'copio' and detail ->> 'section' = v_section and updated_at > now() - interval '1 hour'
    order by created_at desc limit 1;
    if v_row is null then
      insert into public.team_activity (member_id, task_id, kind, detail)
      values (v_member, p_task, 'copio', jsonb_build_object('section', v_section, 'done', v_parts -> 0, 'total', v_parts -> 1));
    else
      update public.team_activity set updated_at = now(), detail = jsonb_build_object('section', v_section, 'done', v_parts -> 0, 'total', v_parts -> 1) where id = v_row;
    end if;
  end loop;
end $$;

-- The testimonial was already asked for: the order leaves "Tu lista de hoy".
alter table public.orders add column review_asked_at timestamptz;
create function public.admin_mark_review_asked(p_order uuid)
returns void language plpgsql security definer set search_path to '' as $$
begin
  if not (select public.is_admin()) then raise exception 'Solo la administradora'; end if;
  update public.orders set review_asked_at = now() where id = p_order;
end $$;
revoke all on function public.admin_mark_review_asked(uuid) from public, anon;
grant execute on function public.admin_mark_review_asked(uuid) to authenticated;
