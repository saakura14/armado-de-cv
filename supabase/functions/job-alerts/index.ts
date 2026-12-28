// Job alerts (armadodecv.com/empleos#alertas):
//   1. reads every open position from armadodecv.com/api/empleos at most every 6 hours and keeps them in job_openings,
//      so it knows which ones are new (first_seen_at);
//   2. right after someone signs up, a welcome email with the openings open today for their rubros and zone;
//   3. then, at most once a week, an email with the openings that appeared since the last one. No new openings, no email.
// Every email has the CV offer and a link to unsubscribe. Called every 15 minutes by pg_cron with the key stored in Vault
// (cron_key); sends between 9 and 21 (Argentina). Secrets: RESEND_API_KEY (and optionally FOLLOWUP_FROM, the sender).
import { createClient } from 'npm:@supabase/supabase-js@2.57.4'

const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
const SITE = 'https://www.armadodecv.com'
const REPLY_TO = 'ayuda.armadodecv@gmail.com'
// Same deadline as lib/year-end.ts: data in by Tue 22/12, delivered before New Year.
const YEAR_END_UNTIL = Date.parse('2026-12-23T03:00:00Z')
const HOUR = 60 * 60 * 1000
// Most openings listed per email (the rest are one click away on the web).
const PER_PAGE = 6
const PER_EMAIL = 18

// Same names as the job pages (lib/empleos.ts), for the emails.
const PAGES: Record<string, string> = {
  starbucks: 'Starbucks', burgerking: 'Burger King', laanonima: 'La Anónima', aeropuertos: 'Aeropuertos Argentina',
  callcenters: 'Call centers', findeano: 'Trabajos para las fiestas', shoppings: 'Shoppings', seguridad: 'Seguridad privada',
  heladerias: 'Heladerías', parquedelacosta: 'Parque de la Costa',
  toyota: 'Toyota', petroleo: 'Petróleo', decathlon: 'Decathlon', temporada: 'Trabajo de temporada', kfc: 'KFC', dota: 'DOTA',
}

type Subscriber = { id: string; name: string; email: string; topics: string[]; zone: string | null; unsubscribe_token: string; last_sent_at: string | null; sent_count: number }
type Job = { url: string; slug: string; title: string; place: string; detail: string; zone: string | null; first_seen_at: string }
type Feed = { pages: string[]; openings: { slug: string; title: string; place: string; detail: string; url: string; zone: string | null }[] }

const escape = (value: string) => value.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]!))
const ars = (value: number) => '$' + value.toLocaleString('es-AR')
const firstName = (name: string) => name.trim().split(/\s+/)[0]
const utm = (campaign: string) => `utm_source=email&utm_medium=alertas&utm_campaign=${campaign}`

function layout(body: string, footer: string) {
  return `<!doctype html><html lang="es"><body style="margin:0;background:#f5efd9;font-family:Arial,Helvetica,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5efd9;padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:20px;overflow:hidden">
<tr><td style="background:#43202c;padding:20px 28px;color:#fbeaec;font-size:20px;font-weight:700">Armado de CV · Búsquedas</td></tr>
<tr><td style="padding:28px;color:#3a2a30;font-size:15px;line-height:1.55">${body}</td></tr>
<tr><td style="padding:16px 28px;background:#fbeaec;color:#6f6a62;font-size:12px;line-height:1.5">${footer}</td></tr>
</table></td></tr></table></body></html>`
}

const button = (href: string, label: string) =>
  `<p style="margin:0 0 16px" align="center"><a href="${href}" style="display:inline-block;background:#c9506d;color:#ffffff;text-decoration:none;font-weight:700;padding:14px 28px;border-radius:999px">${label}</a></p>`

/** The openings that go to this person: their rubros, and their zone (openings without a zone go to everyone). */
const matches = (subscriber: Subscriber, job: Job) =>
  subscriber.topics.includes(job.slug) && (!subscriber.zone || !job.zone || job.zone === subscriber.zone)

/** Openings grouped by page, newest first, with a cap per page and per email. */
function listing(jobs: Job[], campaign: string) {
  const groups = new Map<string, Job[]>()
  for (const job of [...jobs].sort((a, b) => b.first_seen_at.localeCompare(a.first_seen_at))) groups.set(job.slug, [...(groups.get(job.slug) ?? []), job])
  let left = PER_EMAIL
  const html: string[] = []
  const text: string[] = []
  for (const [slug, items] of groups) {
    const shown = items.slice(0, Math.max(1, Math.min(PER_PAGE, left)))
    left -= shown.length
    const page = `${SITE}/empleos/${slug}?${utm(campaign)}`
    const more = items.length - shown.length
    html.push(`<p style="margin:18px 0 6px;font-weight:700;color:#43202c;font-size:16px">${escape(PAGES[slug] ?? slug)} <span style="color:#6f6a62;font-weight:400">(${items.length})</span></p>
<ul style="margin:0;padding-left:18px">${shown.map((job) => `<li style="margin:6px 0"><a href="${job.url}" style="color:#a8435e;font-weight:700;text-decoration:none">${escape(job.title)}</a><br><span style="color:#6f6a62;font-size:13px">${escape(job.detail || job.place)}</span></li>`).join('')}</ul>
<p style="margin:6px 0 0;font-size:13px"><a href="${page}" style="color:#c9506d;font-weight:700">${more > 0 ? `Ver las ${items.length} en la web` : 'Ver en la web, con los pasos para postularte'}</a></p>`)
    text.push(`${PAGES[slug] ?? slug} (${items.length}):\n${shown.map((job) => `- ${job.title} · ${job.detail || job.place}: ${job.url}`).join('\n')}\nTodas: ${page}`)
  }
  return { html: html.join(''), text: text.join('\n\n') }
}

function offer(prices: { from: number | null; firstJob: number | null }, campaign: string) {
  const link = `${SITE}/empleos?${utm(campaign)}#tu-cv`
  const test = `${SITE}/test-ats?${utm(campaign)}`
  const line = `Muchos de estos portales leen tu CV con un sistema (ATS) antes que una persona. Te armo un CV moderno y otro que pasa los filtros${prices.from ? `, desde ${ars(prices.from)}` : ''}${prices.firstJob ? `, o tu primer CV a ${ars(prices.firstJob)}` : ''}.`
  const yearEnd = Date.now() < YEAR_END_UNTIL ? 'Mandame tus datos hasta el martes 22/12 y lo tenés antes de Año Nuevo.' : ''
  return {
    html: `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:22px 0 16px"><tr><td style="background:#fbeaec;border-radius:14px;padding:16px 18px;color:#43202c;font-size:14px;line-height:1.5">📄 <b>¿Tu CV pasa el filtro?</b> Probalo gratis en 1 minuto antes de postularte: <a href="${test}" style="color:#a8435e;font-weight:700">hacer el test ATS</a>.<br><br>${line}${yearEnd ? ` <b>${yearEnd}</b>` : ''}</td></tr></table>${button(link, 'Quiero mi CV listo')}`,
    text: `¿Tu CV pasa el filtro? Probalo gratis en 1 minuto: ${test}\n${line}${yearEnd ? ` ${yearEnd}` : ''} ${link}`,
  }
}

function footer(subscriber: Subscriber) {
  const unsubscribe = `${SITE}/baja?tipo=alertas&t=${subscriber.unsubscribe_token}`
  const change = `${SITE}/empleos?${utm('cambiar')}#alertas`
  return {
    unsubscribe,
    html: `Te escribo porque te anotaste en las alertas de búsquedas de armadodecv.com. Te llegan como máximo una vez por semana y solo si hay búsquedas nuevas. <a href="${change}" style="color:#a8435e">Cambiar rubros o zona</a> · <a href="${unsubscribe}" style="color:#a8435e">No quiero recibir más búsquedas</a>.<br>Armado de CV no forma parte de las empresas: cada una elige a sus candidatos. Nunca pagues por un puesto.`,
    text: `Cambiar rubros o zona: ${change}\nNo quiero recibir más búsquedas: ${unsubscribe}`,
  }
}

function composeWelcome(subscriber: Subscriber, jobs: Job[], prices: { from: number | null; firstJob: number | null }) {
  const name = firstName(subscriber.name)
  const topics = subscriber.topics.map((slug) => PAGES[slug] ?? slug).join(', ')
  const where = subscriber.zone ? ` en ${subscriber.zone}` : ''
  const list = listing(jobs, 'bienvenida')
  const pitch = offer(prices, 'bienvenida')
  const end = footer(subscriber)
  const subject = jobs.length ? `${name}, estas son las búsquedas abiertas hoy` : `${name}, ya estás en las alertas de búsquedas`
  const intro = jobs.length
    ? `Ya estás anotado/a para recibir las búsquedas nuevas de <b>${escape(topics)}</b>${where}. Para arrancar, estas son las <b>${jobs.length}</b> que están abiertas hoy, con el link oficial para postularte:`
    : `Ya estás anotado/a para recibir las búsquedas nuevas de <b>${escape(topics)}</b>${where}. Hoy no hay ninguna abierta en tu zona: apenas aparezca una, te la mando.`
  const body = `<p style="margin:0 0 12px">¡Hola ${escape(name)}! Soy Vale, de Armado de CV 👋</p>
<p style="margin:0 0 4px">${intro}</p>
${list.html}
${pitch.html}
${jobs.length ? '' : button(`${SITE}/empleos?${utm('bienvenida')}`, 'Ver todas las búsquedas')}
<p style="margin:0;color:#6f6a62;font-size:13px">Te escribo una vez por semana como máximo, solo si hay búsquedas nuevas. Para que no se pierdan, agregá este mail a tus contactos.</p>`
  const text = `¡Hola ${name}! Soy Vale, de Armado de CV.\n\nYa estás anotado/a para recibir las búsquedas nuevas de ${topics}${where}.${jobs.length ? ` Estas son las ${jobs.length} abiertas hoy:\n\n${list.text}` : ' Hoy no hay ninguna abierta en tu zona: apenas aparezca una, te la mando.'}\n\n${pitch.text}\n\n${end.text}`
  return { subject, html: layout(body, end.html), text, unsubscribe: end.unsubscribe }
}

function composeWeekly(subscriber: Subscriber, jobs: Job[], prices: { from: number | null; firstJob: number | null }) {
  const name = firstName(subscriber.name)
  const list = listing(jobs, 'semanal')
  const pitch = offer(prices, 'semanal')
  const end = footer(subscriber)
  const subject = jobs.length === 1 ? `${name}, hay 1 búsqueda nueva para vos` : `${name}, hay ${jobs.length} búsquedas nuevas para vos`
  const body = `<p style="margin:0 0 12px">¡Hola ${escape(name)}! 👋</p>
<p style="margin:0 0 4px">Desde mi último mail aparecieron <b>${jobs.length === 1 ? '1 búsqueda nueva' : `${jobs.length} búsquedas nuevas`}</b>${subscriber.zone ? ` en ${subscriber.zone}` : ''} de lo que elegiste. Postulate cuanto antes: las primeras en llegar son las que más ven.</p>
${list.html}
${pitch.html}
<p style="margin:0;color:#6f6a62;font-size:13px">¿Conseguiste trabajo? ¡Contame! Respondé este mail y te doy de baja.</p>`
  const text = `¡Hola ${name}!\n\nDesde mi último mail aparecieron ${jobs.length} búsquedas nuevas de lo que elegiste:\n\n${list.text}\n\n${pitch.text}\n\n${end.text}`
  return { subject, html: layout(body, end.html), text, unsubscribe: end.unsubscribe }
}

Deno.serve(async (request) => {
  if (request.method !== 'POST') return json(405, { error: 'Método no permitido' })
  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
  const { data: key } = await admin.rpc('cron_key')
  if (!key || request.headers.get('x-cron-key') !== key) return json(401, { error: 'No autorizado' })
  const now = Date.now()
  const stamp = new Date(now).toISOString()
  const ago = (hours: number) => new Date(now - hours * HOUR).toISOString()
  const report: Record<string, unknown> = {}

  // 1. The openings, at most every 6 hours (also at night: the welcome emails of the morning find them ready).
  const { data: latest } = await admin.from('job_openings').select('last_seen_at').order('last_seen_at', { ascending: false }).limit(1)
  if (!latest?.length || latest[0].last_seen_at < ago(6)) {
    try {
      const response = await fetch(`${SITE}/api/empleos`, { headers: { 'User-Agent': 'armadodecv-alertas' } })
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      const feed = (await response.json()) as Feed
      const rows = [...new Map(feed.openings.map((job) => [job.url, { ...job, last_seen_at: stamp }])).values()]
      for (let index = 0; index < rows.length; index += 500) {
        const { error } = await admin.from('job_openings').upsert(rows.slice(index, index + 500), { onConflict: 'url' })
        if (error) throw error
      }
      report.synced = rows.length
    } catch (error) {
      report.syncError = String(error)
    }
  }

  const apiKey = Deno.env.get('RESEND_API_KEY')?.trim()
  if (!apiKey) return json(200, { ...report, skipped: 'Falta RESEND_API_KEY' })
  const hour = (new Date().getUTCHours() + 21) % 24
  if (hour < 9 || hour >= 21) return json(200, { ...report, skipped: 'Fuera de horario' })

  const base = () => admin.from('job_alerts').select('id, name, email, topics, zone, unsubscribe_token, last_sent_at, sent_count').is('unsubscribed_at', null)
  const [welcome, weekly, open] = await Promise.all([
    // A couple of minutes after signing up, in case they fix their rubros right away.
    base().is('welcome_sent_at', null).lte('created_at', new Date(now - 2 * 60 * 1000).toISOString()).order('created_at').limit(30),
    base().not('welcome_sent_at', 'is', null).lte('checked_at', ago(6.5 * 24)).order('checked_at').limit(60),
    // Still open: seen in the last day and a half.
    admin.from('job_openings').select('url, slug, title, place, detail, zone, first_seen_at').gte('last_seen_at', ago(36)).limit(5000),
  ])
  const error = welcome.error ?? weekly.error ?? open.error
  if (error) return json(500, { ...report, error: error.message })
  const jobs = (open.data ?? []) as Job[]

  const { data: products } = await admin.from('products').select('id, price').eq('active', true).in('id', ['cv-simple', 'cv-medium', 'cv-premium', 'cv-primer-empleo'])
  const rows = (products ?? []) as { id: string; price: number }[]
  const packPrices = rows.filter((product) => product.id !== 'cv-primer-empleo' && product.price > 0).map((product) => product.price)
  const prices = { from: packPrices.length ? Math.min(...packPrices) : null, firstJob: rows.find((product) => product.id === 'cv-primer-empleo')?.price ?? null }
  const sender = Deno.env.get('FOLLOWUP_FROM')?.trim() || 'Vale de Armado de CV <hola@armadodecv.com>'

  let sent = 0
  const failures: string[] = []
  const deliver = async (subscriber: Subscriber, mail: { subject: string; html: string; text: string; unsubscribe: string }, done: Record<string, unknown>) => {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: sender, to: [subscriber.email], reply_to: REPLY_TO, subject: mail.subject, html: mail.html, text: mail.text,
        headers: { 'List-Unsubscribe': `<${mail.unsubscribe}>` },
      }),
    })
    if (response.ok) {
      await admin.from('job_alerts').update({ ...done, sent_count: subscriber.sent_count + 1 }).eq('id', subscriber.id)
      sent++
    } else {
      failures.push(`${response.status} ${(await response.text()).slice(0, 200)}`)
      // An address Resend rejects (422) is not retried every 15 minutes.
      if (response.status === 422) await admin.from('job_alerts').update({ ...done, unsubscribed_at: stamp }).eq('id', subscriber.id)
    }
  }

  for (const subscriber of (welcome.data ?? []) as Subscriber[]) {
    const mine = jobs.filter((job) => matches(subscriber, job))
    await deliver(subscriber, composeWelcome(subscriber, mine, prices), { welcome_sent_at: stamp, last_sent_at: stamp, checked_at: stamp })
  }
  let quiet = 0
  for (const subscriber of (weekly.data ?? []) as Subscriber[]) {
    const since = subscriber.last_sent_at ?? ''
    const fresh = jobs.filter((job) => job.first_seen_at > since && matches(subscriber, job))
    if (!fresh.length) {
      // Nothing new for them: checked again in a week (nothing is lost, the next email counts from the last one sent).
      await admin.from('job_alerts').update({ checked_at: stamp }).eq('id', subscriber.id)
      quiet++
      continue
    }
    await deliver(subscriber, composeWeekly(subscriber, fresh, prices), { last_sent_at: stamp, checked_at: stamp })
  }
  return json(200, { ...report, sent, quiet, failures })
})
