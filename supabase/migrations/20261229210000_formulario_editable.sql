-- Panel → Formulario: the texts and questions of armadodecv.com/datos, edited by Vale.
-- 'publicado' is what customers see; 'borrador' is what she is changing. Without rows, the page uses the original (lib/form-setup.ts).
create table public.form_versions (
  id text primary key check (id in ('borrador', 'publicado')),
  content jsonb not null check (jsonb_typeof(content) = 'object' and length(content::text) < 100000),
  updated_at timestamptz not null default now()
);
alter table public.form_versions enable row level security;

create policy "form versions read" on public.form_versions for select to anon, authenticated
  using (id = 'publicado' or (select public.is_admin()));
create policy "form versions admin insert" on public.form_versions for insert to authenticated
  with check ((select public.is_admin()));
create policy "form versions admin update" on public.form_versions for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

revoke all on public.form_versions from anon, authenticated;
grant select on public.form_versions to anon;
grant select, insert, update on public.form_versions to authenticated;
