-- Assigning a CV to the team starts the order even if it was waiting for the client: if the texts are with the team,
-- the client already answered. The pause ends like in admin_set_waiting (its business days are added to the deadline).
create or replace function public.team_task_starts_order() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  v_today date := (now() at time zone 'America/Argentina/Buenos_Aires')::date;
begin
  update public.orders set
    status = 'in_progress',
    payment_check = case when payment_check = 'pending' then 'ok' else payment_check end,
    updated_at = now()
  where id = new.order_id and status = 'paid';

  update public.orders o set
    paused_days = o.paused_days + (
      select count(*) from generate_series((o.waiting_since at time zone 'America/Argentina/Buenos_Aires')::date, v_today - 1, interval '1 day') d
      where extract(isodow from d) < 6 and not exists (select 1 from public.holidays h where h.day = d::date)),
    waiting_since = null,
    updated_at = now()
  where o.id = new.order_id and o.status = 'in_progress' and o.waiting_since is not null;
  return new;
end $$;
