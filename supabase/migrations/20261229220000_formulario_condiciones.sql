-- The conditions of the service on the data form ("Antes de empezar" + the box to accept them before sending): when
-- they were accepted and the exact text that was on screen, since Vale can change it in Panel → Formulario.
alter table public.client_forms add column terms_at timestamptz, add column terms_text text;
alter table public.open_forms add column terms_at timestamptz, add column terms_text text;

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
        'terms_at', f.terms_at,
        'terms_text', f.terms_text,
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
        'terms_at', n.terms_at,
        'terms_text', n.terms_text,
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

-- One more argument: the text they accepted. The date only changes if the text does. A page opened before this change
-- doesn't send it, so it is not required here.
drop function public.client_form_save(uuid, jsonb, text[], text, boolean, text);
create function public.client_form_save(p_token uuid, p_answers jsonb, p_files text[], p_photo text, p_submit boolean, p_receipt text default null, p_terms text default null)
returns timestamptz
language plpgsql security definer set search_path = public as $$
declare
  v_prefix text := 'forms/' || p_token::text || '/';
  v_order uuid;
  v_known text[];
  v_at timestamptz;
  v_terms text := case when p_submit then nullif(btrim(left(p_terms, 6000)), '') end;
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
        submitted_at = case when p_submit then now() else submitted_at end,
        terms_at = case when v_terms is distinct from terms_text and v_terms is not null then now() else terms_at end,
        terms_text = coalesce(v_terms, terms_text)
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
      submitted_at = case when p_submit then now() else submitted_at end,
      terms_at = case when v_terms is distinct from terms_text and v_terms is not null then now() else terms_at end,
      terms_text = coalesce(v_terms, terms_text)
  where order_id = v_order
  returning submitted_at into v_at;
  return v_at;
end;
$$;

revoke execute on function public.client_form_save(uuid, jsonb, text[], text, boolean, text, text) from public;
grant execute on function public.client_form_save(uuid, jsonb, text[], text, boolean, text, text) to anon, authenticated;

-- What they accepted goes along to the order.
create or replace function public.admin_attach_form(p_token uuid, p_number bigint) returns void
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
      terms_at = coalesce(v_form.terms_at, terms_at),
      terms_text = coalesce(v_form.terms_text, terms_text),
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
