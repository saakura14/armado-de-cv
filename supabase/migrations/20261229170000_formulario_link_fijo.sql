-- The fixed link armadodecv.com/datos: the same data form as armadodecv.com/datos/<token>, for customers whose order is
-- not in the panel yet (Vale sends one link to everybody, like her old Google form). Each one gets a row here with its
-- own token; in Pedidos she joins it to an order (or makes the sale from it) and the answers go to that order's form.
create table public.open_forms (
  token uuid primary key default gen_random_uuid(),
  -- What they say they bought (null: they are not sure yet).
  pack text references public.products (id) on delete set null,
  answers jsonb not null default '{}'::jsonb,
  files text[] not null default '{}',
  photo text,
  receipt text,
  submitted_at timestamptz,
  seen_at timestamptz,
  updated_at timestamptz,
  -- The push to Vale goes once per form.
  notified_at timestamptz,
  archived_at timestamptz,
  order_id uuid references public.orders (id) on delete set null,
  created_at timestamptz not null default now()
);
create index open_forms_pending on public.open_forms (created_at desc) where order_id is null and archived_at is null;
create index open_forms_order on public.open_forms (order_id) where order_id is not null;

alter table public.open_forms enable row level security;
create policy "open forms admin" on public.open_forms for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
revoke all on public.open_forms from anon;
alter publication supabase_realtime add table public.open_forms;

-- The payment receipt they attach on the fixed link, kept with the order's form when it is joined.
alter table public.client_forms add column receipt text;

-- Starts a form from the fixed link and returns its token.
create function public.client_form_start(p_pack text default null) returns uuid
language plpgsql security definer set search_path = public as $$
declare
  v_pack text := case when p_pack in ('cv-primer-empleo', 'cv-simple', 'cv-medium', 'cv-premium', 'linkedin') then p_pack end;
  v_token uuid;
begin
  -- Opened and never used: nothing in them.
  delete from public.open_forms where updated_at is null and created_at < now() - interval '2 days';
  -- Anti-flood: far above a busy hour.
  if (select count(*) from public.open_forms where created_at > now() - interval '1 hour') >= 60 then
    raise exception 'Hay mucha gente completando el formulario. Probá en unos minutos o escribime por WhatsApp.';
  end if;
  insert into public.open_forms (pack) values (v_pack) returning token into v_token;
  return v_token;
end;
$$;
revoke execute on function public.client_form_start(text) from public;
grant execute on function public.client_form_start(text) to anon, authenticated;

-- Open: the order is going (as before), or it is a form of the fixed link still without an order (30 days to send it,
-- 7 more to change it). Once joined, the fixed link's token follows the order.
create or replace function public.client_form_open(p_token text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1
    from public.orders o
    where o.id = coalesce(
        (select f.order_id from public.client_forms f where f.token::text = p_token),
        (select n.order_id from public.open_forms n where n.token::text = p_token))
      and (o.status in ('pending_payment', 'payment_review', 'paid', 'in_progress') or (o.status = 'delivered' and o.linkedin_pending))
  ) or exists (
    select 1
    from public.open_forms n
    where n.token::text = p_token and n.order_id is null and n.archived_at is null
      and n.created_at > now() - interval '30 days'
      and (n.submitted_at is null or n.submitted_at > now() - interval '7 days')
  );
$$;

create or replace function public.client_form_get(p_token uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(
    (
      select jsonb_build_object(
        'number', o.number,
        'customer_name', o.customer_name,
        'customer_phone', o.customer_phone,
        'items', (
          select coalesce(jsonb_agg(jsonb_build_object('product_id', i.product_id, 'product_name', i.product_name)), '[]'::jsonb)
          from public.order_items i where i.order_id = o.id
        ),
        'answers', f.answers,
        'files', to_jsonb(f.files),
        'photo', f.photo,
        'receipt', f.receipt,
        'submitted_at', f.submitted_at,
        'loose', false,
        'open', public.client_form_open(p_token::text)
      )
      from public.client_forms f
      join public.orders o on o.id = f.order_id
      where f.order_id = coalesce(
        (select c.order_id from public.client_forms c where c.token = p_token),
        (select n.order_id from public.open_forms n where n.token = p_token))
    ),
    (
      select jsonb_build_object(
        'number', null,
        'customer_name', null,
        'customer_phone', null,
        'items', case when p.id is null then '[]'::jsonb else jsonb_build_array(jsonb_build_object('product_id', p.id, 'product_name', p.name)) end,
        'answers', n.answers,
        'files', to_jsonb(n.files),
        'photo', n.photo,
        'receipt', n.receipt,
        'submitted_at', n.submitted_at,
        'loose', true,
        'open', public.client_form_open(p_token::text)
      )
      from public.open_forms n
      left join public.products p on p.id = n.pack
      where n.token = p_token and n.order_id is null
    )
  );
$$;

-- One more argument (the receipt, fixed link only). Files must be in the folder of the link they are using, or be
-- already on the form (it may have been joined from another link).
drop function public.client_form_save(uuid, jsonb, text[], text, boolean);
create function public.client_form_save(p_token uuid, p_answers jsonb, p_files text[], p_photo text, p_submit boolean, p_receipt text default null)
returns timestamptz
language plpgsql security definer set search_path = public as $$
declare
  v_prefix text := 'forms/' || p_token::text || '/';
  v_order uuid;
  v_known text[];
  v_at timestamptz;
begin
  if not public.client_form_open(p_token::text) then
    raise exception 'Este formulario ya está cerrado. Si necesitás cambiar algo, escribime por WhatsApp.';
  end if;
  if jsonb_typeof(p_answers) is distinct from 'object' or length(p_answers::text) > 60000 then
    raise exception 'Las respuestas son demasiado largas.';
  end if;
  if coalesce(cardinality(p_files), 0) > 12 then
    raise exception 'Podés subir hasta 12 archivos.';
  end if;

  v_order := coalesce(
    (select order_id from public.client_forms where token = p_token),
    (select order_id from public.open_forms where token = p_token));
  if v_order is not null then
    select files || array_remove(array[photo, receipt], null) into v_known from public.client_forms where order_id = v_order;
  end if;
  if exists (
    select 1 from unnest(coalesce(p_files, '{}') || array_remove(array[p_photo, p_receipt], null)) as path
    where left(path, length(v_prefix)) <> v_prefix and not path = any (coalesce(v_known, '{}'))
  ) then
    raise exception 'Archivo no válido.';
  end if;

  if v_order is null then
    update public.open_forms
    set answers = p_answers,
        files = coalesce(p_files, '{}'),
        photo = p_photo,
        receipt = p_receipt,
        updated_at = now(),
        submitted_at = case when p_submit then now() else submitted_at end
    where token = p_token
    returning submitted_at into v_at;
    return v_at;
  end if;

  -- What Vale shared from WhatsApp stays, even if the customer's page didn't know about it.
  update public.client_forms
  set answers = p_answers,
      files = coalesce(p_files, '{}') || array(
        select path from unnest(files) as path
        where path like 'forms/%/whatsapp/%' and not path = any (coalesce(p_files, '{}'))
      ),
      photo = p_photo,
      updated_at = now(),
      submitted_at = case when p_submit then now() else submitted_at end
  where order_id = v_order
  returning submitted_at into v_at;
  return v_at;
end;
$$;
revoke execute on function public.client_form_save(uuid, jsonb, text[], text, boolean, text) from public;
grant execute on function public.client_form_save(uuid, jsonb, text[], text, boolean, text) to anon, authenticated;

-- Anybody can start a form now, so each one has room for a limited number of files.
create function public.client_form_room(p_token text) returns boolean
language sql stable security definer set search_path = public as $$
  select count(*) < 30 from storage.objects where bucket_id = 'cv-sources' and name like 'forms/' || p_token || '/%';
$$;
revoke execute on function public.client_form_room(text) from public;
grant execute on function public.client_form_room(text) to anon, authenticated;

drop policy "cv sources: client form upload" on storage.objects;
create policy "cv sources: client form upload" on storage.objects for insert to anon, authenticated
  with check (
    bucket_id = 'cv-sources'
    and (storage.foldername(name))[1] = 'forms'
    and public.client_form_open((storage.foldername(name))[2])
    and public.client_form_room((storage.foldername(name))[2])
  );

-- Joins a form of the fixed link to an order: its answers win over what the order's form had, files add up, and the
-- order takes the phone when it had none. It shows up in Hoy as "Datos recibidos".
create function public.admin_attach_form(p_token uuid, p_number bigint) returns void
language plpgsql security definer set search_path = public as $$
declare
  v_form public.open_forms;
  v_order uuid;
begin
  if not public.is_admin() then raise exception 'Solo la administradora.'; end if;
  select * into v_form from public.open_forms where token = p_token and order_id is null for update;
  if not found then raise exception 'Esos datos ya están en un pedido.'; end if;
  select id into v_order from public.orders where number = p_number;
  if v_order is null then raise exception 'No encontré ese pedido.'; end if;

  insert into public.client_forms (order_id) values (v_order) on conflict do nothing;
  update public.client_forms
  set answers = answers || coalesce((select jsonb_object_agg(key, value) from jsonb_each(v_form.answers) where value not in ('""'::jsonb, 'null'::jsonb)), '{}'::jsonb),
      files = files || array(select path from unnest(v_form.files) as path where not path = any (files)),
      photo = coalesce(v_form.photo, photo),
      receipt = coalesce(v_form.receipt, receipt),
      updated_at = now(),
      submitted_at = coalesce(v_form.submitted_at, submitted_at),
      seen_at = null
  where order_id = v_order;
  update public.orders
  set customer_phone = nullif(btrim(v_form.answers ->> 'phone'), '')
  where id = v_order and coalesce(btrim(customer_phone), '') = '' and nullif(btrim(v_form.answers ->> 'phone'), '') is not null;
  update public.open_forms set order_id = v_order, seen_at = coalesce(seen_at, now()) where token = p_token;
end;
$$;
revoke execute on function public.admin_attach_form(uuid, bigint) from public, anon;
grant execute on function public.admin_attach_form(uuid, bigint) to authenticated;
