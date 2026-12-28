-- "Reportar un error": whoever builds the CV flags a mistake in Vale's texts. It travels as a chat message (so it brings
-- the unread count and the notification it already has) with the detail in `report`, and Vale marks it as fixed.
--   report: { section: 'moderno' | 'ats' | 'carta' | 'moderno-0'..., label: 'CV moderno', kind: 'Ortografía', quote: 'the wrong bit' }
alter table public.team_messages
  add column if not exists report jsonb,
  add column if not exists fixed_at timestamptz;
alter table public.team_messages
  add constraint team_messages_report_check check (report is null or (sender = 'member' and jsonb_typeof(report) = 'object' and length(report::text) <= 4000));
create index if not exists team_messages_open_reports on public.team_messages (member_id, created_at desc) where report is not null;

-- Only Vale marks a report as fixed (or opens it again). Her policy doesn't let her update the member's messages, on purpose.
create or replace function public.admin_team_report_fixed(p_message uuid, p_fixed boolean default true)
returns timestamptz
language plpgsql security definer set search_path to ''
as $function$
declare v_at timestamptz;
begin
  if not coalesce(public.is_admin(), false) then raise exception 'Solo la administradora'; end if;
  update public.team_messages
    set fixed_at = case when p_fixed then coalesce(fixed_at, now()) end, read_at = coalesce(read_at, now())
    where id = p_message and report is not null
    returning fixed_at into v_at;
  if not found then raise exception 'No encontré ese reporte'; end if;
  return v_at;
end $function$;
revoke execute on function public.admin_team_report_fixed(uuid, boolean) from public, anon;
grant execute on function public.admin_team_report_fixed(uuid, boolean) to authenticated;
