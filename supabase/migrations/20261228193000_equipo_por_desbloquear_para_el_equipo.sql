-- Vale approved it (28/12): the team member gets the list too, not only the admin. Same body, only the gate changes.
create or replace function public.team_locked_work()
returns table (id uuid, order_number bigint, client_name text, pack_name text)
language plpgsql stable security definer set search_path to ''
as $function$
begin
  if not coalesce(public.is_admin(), false) and public.my_team_member_id() is null then return; end if;
  return query
    select i.id, o.number,
      coalesce(nullif(regexp_replace(trim((regexp_split_to_array(coalesce(o.customer_name, ''), '\s+[-–(]'))[1]), '\s+', ' ', 'g'), ''), 'Cliente'),
      i.product_name
    from public.orders o
    join public.order_items i on i.order_id = o.id
    where o.number < 90000 and o.waiting_since is null
      -- The same packs as TEAM_PACKS in lib/team.ts.
      and i.product_id in ('cv-primer-empleo', 'cv-simple', 'cv-medium', 'cv-premium', 'personalizado')
      and (o.status = 'paid' or (o.status = 'in_progress' and exists (select 1 from public.team_tasks t where t.order_id = o.id)))
      and not exists (select 1 from public.team_tasks t where t.order_item_id = i.id)
      and not exists (select 1 from public.cv_builds b where b.order_item_id = i.id)
    order by o.number, i.id;
end $function$;
