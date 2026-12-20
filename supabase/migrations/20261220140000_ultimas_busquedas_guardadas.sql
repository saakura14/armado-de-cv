-- The last openings read from a portal (up to 3 days old), for the job pages when the portal doesn't answer:
-- Toyota's returns 429 to Vercel from time to time. They are public ads, so anyone may read them.
create or replace function public.last_openings(p_slug text)
returns table (title text, place text, detail text, url text)
language sql stable security definer set search_path = ''
as $$
  select o.title, o.place, o.detail, o.url
  from public.job_openings o
  where o.slug = p_slug
    and o.last_seen_at = (select max(l.last_seen_at) from public.job_openings l where l.slug = p_slug)
    and o.last_seen_at > now() - interval '3 days'
  order by o.title;
$$;
revoke all on function public.last_openings(text) from public;
grant execute on function public.last_openings(text) to anon, authenticated, service_role;
