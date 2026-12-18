import { COMPANIES, getOpenings, readErrors, zoneOf } from '@/lib/empleos'

// Every open position of the job pages, with its zone, for the job-alerts function (Supabase) that emails the new ones.
// Same cache as the pages: the portals are read at most once an hour.
export const revalidate = 3600

export async function GET() {
  const pages = await Promise.all(Object.keys(COMPANIES).map(async (slug) => ({ slug, openings: await getOpenings(slug) })))
  return Response.json({
    // Pages whose portal didn't answer are left out, so the function doesn't take their openings as closed.
    pages: pages.filter(({ openings }) => openings).map(({ slug }) => slug),
    errors: Object.fromEntries(pages.filter(({ openings }) => !openings).map(({ slug }) => [slug, readErrors[slug] ?? 'Sin respuesta'])),
    openings: pages.flatMap(({ slug, openings }) => (openings ?? []).map((job) => ({
      slug, title: job.title, place: job.place, detail: job.detail, url: job.url, zone: zoneOf(job),
    }))),
  })
}
