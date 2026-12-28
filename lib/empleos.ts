/**
 * Open positions of big employers, read live from their official job portals, for the "Cómo y dónde postularte"
 * landing pages that the Instagram carousels point to. Each posting links to the company's own page to apply.
 */

import { SUPABASE_KEY, SUPABASE_URL } from '@/lib/supabase'

export type Opening = { title: string; place: string; detail: string; posted: string; url: string; entry: boolean }

type Company = {
  name: string
  legalName: string
  logo: string
  logoSize: [number, number]
  /** Where the openings come from: a HiringRoom portal (20 per page at /jobs/index/<page>, or one brand of a group at /portal/<brand>/jobs), a Genoma.work jobs site, a
   *  SuccessFactors career site (its public XML feed), a Workday site (only the given locations) or, for pages about
   *  several employers, a list checked by hand. */
  source: { kind: 'hiringroom'; portal: string; brand?: string } | { kind: 'genoma'; slug: string } | { kind: 'successfactors'; host: string; company: string } | { kind: 'workday'; host: string; tenant: string; site: string; locations: string[] } | { kind: 'links'; checked: string; openings: Opening[] }
  /** Pages about several employers (call centers, fin de año) replace the company wording of the landing. */
  heading?: string
  intro?: string
  /** Public page with all the openings, for the fallback link and the "your zone isn't listed" note. */
  portal: string
  /** "Hoy <legalName> tiene <n> <countText> en su portal oficial." */
  countText: string
  /** 'entry' splits store/plant jobs from office ones (entry matches the first); 'place' lists every opening by city.
   *  `empty` shows when no opening is an entry one. */
  group: { by: 'entry'; entry: RegExp; title: string; text: string; empty?: string; restTitle?: string } | { by: 'place'; title: string; text: string; first?: string }
  steps: string[]
  more: string
}

export const COMPANIES: Record<string, Company> = {
  starbucks: {
    name: 'Starbucks',
    legalName: 'Starbucks Argentina',
    logo: '/img/empresas/starbucks.png',
    logoSize: [1024, 1024],
    source: { kind: 'genoma', slug: 'sbx-ar' },
    portal: 'https://app.genoma.work/jobs/sbx-ar',
    countText: 'locales con búsqueda de barista abierta',
    group: { by: 'place', title: 'Barista, local por local', text: 'Buscá tu zona y postulate a los locales que te queden cerca. En el portal también podés elegir varios locales a la vez.' },
    steps: [
      'Elegí el local que te quede cerca (o varios a la vez) y tocá "Postularme".',
      'Se abre su portal oficial: completá tus datos.',
      'Hacé las evaluaciones online en un lugar tranquilo, con buena conexión: tenés un solo intento.',
      'Tené tu CV listo en PDF para cuando te lo pidan.',
    ],
    more: 'Las búsquedas son de su portal oficial, el mismo al que lleva el botón "Postular acá" de starbucks.com.ar.',
  },
  burgerking: {
    name: 'Burger King',
    legalName: 'Burger King Argentina',
    logo: '/img/empresas/burgerking.png',
    logoSize: [1024, 400],
    source: { kind: 'genoma', slug: 'bk-ar' },
    portal: 'https://app.genoma.work/jobs/bk-ar',
    countText: 'locales con búsqueda de crew abierta',
    group: { by: 'place', title: 'Crew, local por local', text: 'Buscá tu zona y postulate a los locales que te queden cerca. Es el puesto de entrada: no hace falta experiencia.' },
    steps: [
      'Elegí el local que te quede cerca y tocá "Postularme".',
      'Se abre su portal oficial (el mismo del botón "Empleo" de burgerking.com.ar): completá tus datos.',
      'Hacé la evaluación online tranquilo y con buena conexión: es un juego, no un examen.',
      'Tené tu CV listo en PDF, con tu disponibilidad horaria bien a la vista.',
    ],
    more: 'Las búsquedas son de su portal oficial, el mismo al que lleva "Empleo" en burgerking.com.ar.',
  },
  laanonima: {
    name: 'La Anónima',
    legalName: 'La Anónima',
    logo: '/img/empresas/laanonima.png',
    logoSize: [960, 514],
    source: { kind: 'hiringroom', portal: 'https://laanonima.hiringroom.com' },
    portal: 'https://laanonima.hiringroom.com/jobs',
    countText: 'búsquedas abiertas',
    group: { by: 'entry', entry: /sucursal|caja|reposici|operari|personal|asesor|maestranza/i, title: 'Sucursales y depósitos', text: 'Cajas, reposición, carnicería, panadería, limpieza, depósito y mantenimiento. Casi todas piden secundario completo; leé los requisitos de cada aviso.' },
    steps: [
      'Elegí la búsqueda que va con tu perfil y tu zona.',
      'Tocá "Postularme": se abre el portal oficial de la empresa.',
      'Completá tus datos y cargá tu CV en PDF, sin columnas ni tablas, para que el sistema lo lea bien.',
      'Te escribe INDI, su asistente virtual, por WhatsApp: respondé sus preguntas rápido y completo.',
    ],
    more: '¿No encontrás tu zona? En el portal oficial también podés subir tu CV a su base general.',
  },
  aeropuertos: {
    name: 'Aeropuertos Argentina',
    legalName: 'Aeropuertos Argentina',
    logo: '/img/empresas/aeropuertos.png',
    logoSize: [1152, 144],
    source: { kind: 'successfactors', host: 'https://career19.sapsf.com', company: 'aeropuerto' },
    portal: 'https://career19.sapsf.com/career?company=aeropuerto',
    countText: 'búsquedas abiertas',
    group: { by: 'entry', entry: /auxiliar|asistente|operario|nivel \d|mantenimiento/i, title: 'En los aeropuertos', text: 'Operaciones y mantenimiento en aeropuertos de todo el país. Casi todas piden secundario completo y disponibilidad para turnos rotativos; leé los requisitos de cada aviso.' },
    steps: [
      'Elegí la búsqueda que va con tu perfil y tu zona.',
      'Tocá "Postularme": se abre su portal oficial de empleos.',
      'Creá tu usuario y cargá tu CV en PDF, sin columnas ni tablas, para que el sistema lo lea bien.',
      'Revisá tu mail (y el spam): por ahí te avisan si avanzás a la entrevista.',
    ],
    more: 'Las búsquedas son de su portal oficial, el mismo al que lleva "Trabajá con nosotros" de aeropuertosargentina.com.',
  },
  // Checked by hand on 15/11/2026 (tp.com Argentina careers and the companies' own profiles on Computrabajo): re-check
  // before promoting the page again, postings close.
  callcenters: {
    name: 'call centers',
    legalName: 'TP (ex Teleperformance), Konecta y Atento',
    logo: '/img/empresas/callcenters.png',
    logoSize: [1000, 720],
    heading: 'Trabajar en un call center',
    intro: 'TP (ex Teleperformance), Konecta y Atento están tomando gente. Los dos primeros no piden experiencia: alcanza con el secundario completo.',
    source: { kind: 'links', checked: '15/11/2026', openings: [
      { title: 'Atención telefónica presencial (sin experiencia, part time)', place: 'TP (ex Teleperformance)', detail: 'CABA (Microcentro)', posted: '', url: 'https://www.tp.com/es-ar/job-opportunities/argentina/atenci%C3%B3n-ba-representante-atenci%C3%B3n-telef%C3%B3nica-presencial-caba/', entry: true },
      { title: 'Representantes de atención telefónica', place: 'TP (ex Teleperformance)', detail: 'Chaco', posted: '', url: 'https://www.tp.com/es-ar/job-opportunities/argentina/atenci%C3%B3n-chaco-representantes-de-atenci%C3%B3n-telef%C3%B3nica/', entry: true },
      { title: 'Atención al cliente bilingüe (inglés), part time', place: 'TP (ex Teleperformance)', detail: 'Inglés avanzado', posted: '', url: 'https://www.tp.com/es-ar/job-opportunities/argentina/representantes-de-atencion-al-cliente-bilinguee-ingles-part-time/', entry: true },
      { title: 'Intérpretes bilingües, 100% remoto', place: 'TP (ex Teleperformance)', detail: 'Inglés avanzado', posted: '', url: 'https://www.tp.com/es-ar/job-opportunities/argentina/interpretes-bilinguees-con-dominio-en-ingles-avanzado-trabajo-100-remoto/', entry: true },
      { title: 'Representante comercial telefónico', place: 'Konecta', detail: 'Córdoba', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-cordoba-representante-comercial-telefonico-perfil-asesor-comercial-en-cordoba-6206F1E4871A894261373E686DCF3405', entry: true },
      { title: 'Representante de atención técnica', place: 'Konecta', detail: 'Córdoba', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-representante-de-atencion-tecnica-cordoba-perfil-soporte-tecnico-en-cordoba-CAFEA5F9047F91D661373E686DCF3405', entry: true },
      { title: 'Representante corporativo de atención', place: 'Konecta', detail: 'Rosario', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-representante-corporativo-perfil-atencion-en-rosario-FD94D516D46CA10761373E686DCF3405', entry: true },
      { title: 'Asesor/a de ventas telefónicas para un banco, part time', place: 'Konecta', detail: 'CABA (San Nicolás)', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-buenos-aires-asesor-de-ventas-telefonicas-para-entidad-bancaria-part-time-perfil-asesor-comercial-en-san-nicolas-F9A2B516410F04F961373E686DCF3405', entry: true },
      { title: 'Asesor/a de cobranzas telefónicas', place: 'Konecta', detail: 'CABA (San Nicolás)', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-buenos-aires-asesor-de-recupero-crediticio-por-canales-telefonicos-perfil-asesor-de-cobranzas-en-san-nicolas-3133FEC1CD45EF8161373E686DCF3405', entry: true },
      { title: 'Televentas de seguros (con experiencia en ventas)', place: 'Atento', detail: 'CABA (Monserrat)', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-buscamos-representantes-de-televentas-de-seguros-bancarizados-en-monserrat-caba-con-experiencia-en-ventas-de-intangiblesservicios-en-monserrat-F7C43A84C86B0BDD61373E686DCF3405', entry: true },
      { title: 'Televentas de productos bancarios (con experiencia en ventas)', place: 'Atento', detail: 'CABA (Monserrat)', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-buscamos-incorporar-representantes-de-televenta-de-productos-bancarios-en-caba-con-experiencia-en-ventas-en-frio-en-monserrat-587F103C0C4C07C361373E686DCF3405', entry: true },
      { title: 'Telemarketing para una prepaga (con experiencia en ventas)', place: 'Atento', detail: 'CABA (Monserrat)', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-representantes-de-telemarketing-para-importante-empresa-de-medicina-prepaga-en-caba-con-experiencia-en-ventas-intangiblesservicios-en-monserrat-A546672EC6EA733A61373E686DCF3405', entry: true },
      { title: 'Telemarketing para una universidad (con experiencia en ventas)', place: 'Atento', detail: 'CABA (Monserrat)', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-representantes-de-telemarketing-para-importante-universidad-en-caba-con-experiencia-en-ventas-en-frio-de-intangibles-en-monserrat-AE0705CC81D030C861373E686DCF3405', entry: true },
    ] },
    portal: 'https://www.tp.com/es-ar/ubicaciones/argentina/carreras/',
    countText: 'búsquedas abiertas',
    group: { by: 'place', title: 'Búsquedas por empresa', text: 'Tocá cada empresa para ver sus búsquedas. Casi todas piden secundario completo y ser mayor de 18; leé los requisitos de cada aviso.' },
    steps: [
      'Elegí la búsqueda que va con tu zona y tu disponibilidad horaria.',
      'Tocá "Postularme": se abre el aviso oficial de la empresa.',
      'Cargá tu CV en PDF, con tu experiencia en atención al público o ventas bien a la vista (changas y el negocio familiar cuentan).',
      'Tené el teléfono a mano: suelen llamar o escribir por WhatsApp para una entrevista corta.',
    ],
    more: 'TP publica en su portal de carreras; Konecta y Atento, en sus perfiles oficiales de Computrabajo. Revisado el 15/11/2026: los avisos se cierran cuando cubren el puesto.',
  },
  findeano: {
    name: 'fin de año',
    legalName: 'los portales de empleo',
    logo: '/img/empresas/findeano.png',
    logoSize: [1000, 600],
    heading: 'Trabajos para las fiestas',
    intro: 'Randstad proyecta más de 2.000 puestos para fin de año, y 7 de cada 10 son de logística: depósitos, supermercados y gastronomía.',
    source: { kind: 'links', checked: '15/11/2026', openings: [
      { title: 'Jumbo, Disco, Vea y Easy (Cencosud)', place: 'Supermercados', detail: 'Cajas, reposición y depósito', posted: '', url: 'https://empleos.cencosud.com', entry: true },
      { title: 'Coto', place: 'Supermercados', detail: 'Cajas, reposición, carnicería y verdulería', posted: '', url: 'https://www.coto.com.ar/empleos', entry: true },
      { title: 'Carrefour', place: 'Supermercados', detail: 'Empleados/as polivalentes, part time', posted: '', url: 'https://carrefour-argentina.pandape.computrabajo.com', entry: true },
      { title: 'Randstad', place: 'Depósitos y logística', detail: 'Buscá "eventual", "picker" u "operario"', posted: '', url: 'https://www.randstad.com.ar', entry: true },
      { title: 'Adecco', place: 'Depósitos y logística', detail: 'Buscá "eventual", "picker" u "operario"', posted: '', url: 'https://www.adecco.com.ar', entry: true },
      { title: 'ManpowerGroup', place: 'Depósitos y logística', detail: 'Buscá "eventual", "picker" u "operario"', posted: '', url: 'https://www.manpower.com.ar', entry: true },
      { title: 'Portal Empleo (oficial y gratis)', place: 'Gastronomía, comercios y más', detail: 'Mozos/as, cocina, repositores, operarios y McDonald\'s', posted: '', url: 'https://www.portalempleo.gob.ar/OfertasLaborales', entry: true },
    ] },
    portal: 'https://www.portalempleo.gob.ar/OfertasLaborales',
    countText: 'portales para postularte',
    group: { by: 'place', title: 'Dónde postularte, por rubro', text: 'Supermercados en sus portales oficiales, depósitos a través de las consultoras que contratan eventuales, y Portal Empleo para el resto.' },
    steps: [
      'Elegí el rubro y entrá al portal oficial.',
      'Buscá "eventual", "temporada", "part time" o el puesto (cajero/a, repositor/a, picker).',
      'Cargá tu CV en PDF con tu disponibilidad arriba de todo: fines de semana, feriados, 24 y 31.',
      'Postulate en noviembre: las búsquedas de fin de año se llenan rápido.',
    ],
    more: 'Proyección de Randstad publicada en octubre de 2026. Los links llevan a los portales oficiales, revisados el 15/11/2026.',
  },
  // Checked by hand on 07/12/2026 (Computrabajo "vendedor/a shopping" and "vendedor temporada", only postings of the last
  // 7 days, store jobs only): re-check before promoting again, postings close.
  shoppings: {
    name: 'shoppings',
    legalName: 'los locales de los shoppings',
    logo: '/img/empresas/shoppings.png',
    logoSize: [1000, 600],
    heading: 'Trabajar en un shopping: Navidad, Reyes y verano',
    intro: 'Los locales de los shoppings siguen sumando vendedores y cajeros eventuales para Navidad, Reyes y el verano. Si entrás como temporario, cobrás lo mismo que un efectivo de tu categoría por el convenio de comercio, y al terminar te corresponden el aguinaldo y las vacaciones proporcionales.',
    source: { kind: 'links', checked: '07/12/2026', openings: [
      { title: 'Vendedores/as y cajeros/as eventuales (Navidad y Reyes)', place: 'CABA', detail: 'San Nicolás', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-vendedores-y-cajeros-eventuales-temporada-de-navidad-y-reyes-en-san-nicolas-B2B6CFF2439C6ED761373E686DCF3405', entry: true },
      { title: 'Asesores/as de ventas eventuales', place: 'CABA', detail: 'Abasto Shopping', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-asesoresas-de-ventas-eventual-abasto-req266692-en-balvanera-13D8194059B9809561373E686DCF3405', entry: true },
      { title: 'Asesora de ventas eventual, refuerzo de fiestas', place: 'CABA', detail: 'Dot Baires Shopping', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-asesora-de-ventas-eventual-dot-refuerzo-fiestas-en-saavedra-A20D15ABBEA5416861373E686DCF3405', entry: true },
      { title: 'Asistente de ventas', place: 'CABA', detail: 'Dot Baires Shopping', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-asistente-de-ventas-shopping-dot-en-saavedra-1986FA58C250ADAF61373E686DCF3405', entry: true },
      { title: 'Vendedor/a de isla de electrónica', place: 'CABA', detail: 'Dot Baires Shopping', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-vendedora-isla-electronica-dot-baires-shopping-dot-baires-shopping-ciudad-autonoma-de-buenos-aires-en-saavedra-CC96273C1849074861373E686DCF3405', entry: true },
      { title: 'Vendedores/as para fiestas y vacaciones (Equus)', place: 'CABA', detail: 'Palermo', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-vendedores-para-coberturas-de-fiestas-y-vacaciones-buenos-aires-en-palermo-CBF6F72DCE635FF861373E686DCF3405', entry: true },
      { title: 'Vendedoras/es para fiestas y vacaciones (Mimo & Co)', place: 'CABA', detail: 'Shoppings de CABA, full time', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-vendedorases-para-shopping-de-caba-para-periodo-de-fiestas-y-vacaciones-presencial-full-time-en-retiro-2C71357010DBEB5661373E686DCF3405', entry: true },
      { title: 'Vendedor/a de salón para shopping, eventual', place: 'CABA', detail: 'Palermo', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-vendedora-de-salon-para-shopping-eventual-en-palermo-582897374A8A9DF761373E686DCF3405', entry: true },
      { title: 'Vendedor/a de salón para shopping, eventual', place: 'CABA', detail: 'Villa Lugano', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-vendedora-de-salon-para-shopping-eventual-en-villa-lugano-21C1DEA7573452F361373E686DCF3405', entry: true },
      { title: 'Asesoras de ventas, temporada de Navidad (Todomoda · Isadora)', place: 'CABA', detail: 'Caballito', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-asesoras-de-ventas-temporada-de-navidad-todomoda-isadora-caba-buenos-aires-en-caballito-6E6A96971D77727B61373E686DCF3405', entry: true },
      { title: 'Asesoras comerciales de refuerzo (Tune)', place: 'CABA', detail: 'CABA y GBA', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-asesoras-comerciales-de-refuerzo-caba-y-gba-en-san-nicolas-8D1094BCD0D3B2FC61373E686DCF3405', entry: true },
      { title: 'Vendedora de accesorios (Ramira), $1.000.000', place: 'CABA', detail: 'El Solar Shopping, Belgrano', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-vendedora-para-ramira-marca-de-accesorios-en-el-solar-shopping-el-solar-shopping-en-belgrano-A1476D1F391BC2FA61373E686DCF3405', entry: true },
      { title: 'Vendedores/as (Riiing · JBL)', place: 'CABA', detail: 'Alto Palermo Shopping', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-vendedores-riiingjbl-alto-palermo-shopping-en-palermo-B6AA80D535E7D59161373E686DCF3405', entry: true },
      { title: 'Vendedores/as (Riiing)', place: 'CABA', detail: 'Devoto Shopping', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-vendedores-riiing-en-devoto-shopping-en-villa-devoto-161765B4473E58CD61373E686DCF3405', entry: true },
      { title: 'Vendedores/as y cajeros/as eventuales (Navidad y Reyes)', place: 'GBA Norte', detail: 'San Isidro', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-vendedores-y-cajeros-eventuales-temporada-de-navidad-y-reyes-en-san-isidro-6A7A15E53FAA5FE761373E686DCF3405', entry: true },
      { title: 'Asesores/as de ventas eventuales', place: 'GBA Norte', detail: 'Unicenter Shopping, Martínez', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-asesoresas-de-ventas-eventual-unicenter-req266127-en-martinez-D5E49D9BA3B8376B61373E686DCF3405', entry: true },
      { title: 'Asistente de ventas', place: 'GBA Norte', detail: 'Unicenter Shopping, Martínez', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-asistente-de-ventas-shopping-unicenter-en-martinez-3202B3CBDA8A1A4C61373E686DCF3405', entry: true },
      { title: 'Asesores/as de ventas eventuales', place: 'GBA Norte', detail: 'Vicente López', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-asesoresas-de-ventas-eventual-vicente-lopez-req266699-en-vicente-lopez-40CA41C808B2D41D61373E686DCF3405', entry: true },
      { title: 'Asistente de ventas', place: 'GBA Norte', detail: 'Shopping Soleil, Boulogne', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-asistente-de-ventas-shopping-soleil-en-boulogne-8B846E5A6E5912D761373E686DCF3405', entry: true },
      { title: 'Vendedores/as (Riiing), $740.000', place: 'GBA Norte', detail: 'Shopping Soleil, Boulogne', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-vendedores-riiing-en-shopping-soleil-premium-outlet-en-boulogne-22CB1C641B19CA5661373E686DCF3405', entry: true },
      { title: 'Vendedoras/es para fiestas y vacaciones (Mimo & Co)', place: 'GBA Norte', detail: 'Tortuguitas', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-vendedorases-para-shopping-de-gba-para-periodo-de-fiestas-y-vacaciones-presencial-full-time-en-tortuguitas-BA9BD55FA9DF350D61373E686DCF3405', entry: true },
      { title: 'Vendedoras/es eventuales con experiencia en caja, $1.175.000', place: 'GBA Norte', detail: 'Olivos, de 13 a 22', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-vendedoras-y-vendedores-con-experiencia-en-caja-eventual-noviembre-y-diciembre-zona-olivos-horario-de-trabajo-de-13-a-22-hs-en-olivos-27B4764C0232C8B261373E686DCF3405', entry: true },
      { title: 'Vendedora (Open Candy)', place: 'GBA Norte', detail: 'Shopping de zona norte, Martínez', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-vendedora-en-shopping-zona-norte-en-martinez-CA854690C69A4AB461373E686DCF3405', entry: true },
      { title: 'Vendedores/as (Riiing), $710.000', place: 'GBA Oeste', detail: 'Plaza Oeste Shopping, Morón', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-vendedores-riiing-en-plaza-oeste-shopping-en-moron-DFC39560F15932C061373E686DCF3405', entry: true },
      { title: 'Vendedoras/es para fiestas y vacaciones (Mimo & Co)', place: 'GBA Oeste', detail: 'San Miguel', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-vendedorases-para-shopping-de-zona-oeste-para-periodo-de-fiestas-y-vacaciones-en-san-miguel-193768A13F3B2C4561373E686DCF3405', entry: true },
      { title: 'Vendedora (Open Candy), $750.000', place: 'GBA Oeste', detail: 'Shopping de zona oeste, Haedo', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-vendedora-en-shopping-zona-oeste-en-haedo-F19F35735763FFB761373E686DCF3405', entry: true },
      { title: 'Vendedores/as y cajeros/as eventuales (Navidad y Reyes)', place: 'GBA Sur', detail: 'Avellaneda', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-vendedores-y-cajeros-eventuales-temporada-de-navidad-y-reyes-en-avellaneda-184A01883B1E43BA61373E686DCF3405', entry: true },
      { title: 'Vendedores/as (Riiing)', place: 'GBA Sur', detail: 'Alto Avellaneda Shopping', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-vendedores-riiing-en-alto-avellaneda-shopping-en-avellaneda-6AD627ACA0FCB00D61373E686DCF3405', entry: true },
      { title: 'Vendedor/a de salón (Gi Group)', place: 'GBA Sur', detail: 'Alto Avellaneda Shopping', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-vendedor-de-salon-tienda--alto-avellaneda-en-avellaneda-DEAFFCDF9E090D6A61373E686DCF3405', entry: true },
      { title: 'Vendedora (Open Candy), $750.000', place: 'GBA Sur', detail: 'Shopping de zona sur, Avellaneda', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-vendedora-en-shopping-zona-sur-en-avellaneda-AC8D040415DCCCFF61373E686DCF3405', entry: true },
      { title: 'Vendedores/as y cajeros/as eventuales (Navidad y Reyes)', place: 'Interior', detail: 'La Plata', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-vendedores-y-cajeros-eventuales-temporada-de-navidad-y-reyes-en-la-plata-76E8DD23F95C576B61373E686DCF3405', entry: true },
      { title: 'Vendedoras/es para shopping, full time', place: 'Interior', detail: 'Rosario', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-vendedorases-para-shopping-de-rosario-santa-fe-presencial-full-time-en-rosario-8D76C4CB2903878861373E686DCF3405', entry: true },
      { title: 'Vendedores/as para fiestas y vacaciones (Equus)', place: 'Interior', detail: 'Rosario', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-vendedores-para-coberturas-de-fiestas-y-vacaciones-buenos-aires-en-rosario-B12F41276086C48D61373E686DCF3405', entry: true },
      { title: 'Asesores/as de ventas eventuales', place: 'Interior', detail: 'Rosario', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-asesoresas-de-ventas-eventual-rosario-req20266706-req20266706-en-rosario-93752448F87C045161373E686DCF3405', entry: true },
      { title: 'Vendedora (Open Candy), $800.000', place: 'Interior', detail: 'Shopping de Rosario', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-vendedora-en-shopping-rosario-en-rosario-521DC73448E38B4D61373E686DCF3405', entry: true },
      { title: 'Asesoras de ventas, temporada de Navidad (Todomoda · Isadora)', place: 'Interior', detail: 'Rosario', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-asesoras-de-ventas-temporada-de-navidad-todomoda-isadora-rosario-en-rosario-824EF352ACA7BDBE61373E686DCF3405', entry: true },
      { title: 'Personal eventual (Adidas)', place: 'Interior', detail: 'Santa Fe', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-seleccion-de-personal-adidas-localidad-santa-fe-contrato-eventual-en-santa-fe-3862BF0059E9774061373E686DCF3405', entry: true },
      { title: 'Asesoras de ventas, temporada de Navidad (Todomoda · Isadora)', place: 'Interior', detail: 'Córdoba', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-asesoras-de-ventas-temporada-de-navidad-todomoda-isadora-cordoba-en-cordoba-1286D29B2ECA1DA161373E686DCF3405', entry: true },
      { title: 'Vendedores/as (Riiing · Diggit · JBL)', place: 'Interior', detail: 'Nuevocentro Shopping, Córdoba', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-vendedores-riiingdiggitjbl-en-nuevocentro-shopping-en-cordoba-467FBA3FCB6CF3C061373E686DCF3405', entry: true },
      { title: 'Asesoras de ventas, temporada de Navidad (Todomoda · Isadora)', place: 'Interior', detail: 'Mendoza', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-asesoras-de-ventas-temporada-de-navidad-todomoda-isadora-mendoza-en-mendoza-3DD26C536AC10F4C61373E686DCF3405', entry: true },
      { title: 'Vendedora (Open Candy), $800.000', place: 'Interior', detail: 'Shopping de Mendoza', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-vendedora-en-shopping-mendoza-en-mendoza-62F76D8137EAC46861373E686DCF3405', entry: true },
      { title: 'Asesoras de ventas, temporada de Navidad (Todomoda · Isadora)', place: 'Interior', detail: 'Neuquén', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-asesoras-de-ventas-temporada-de-navidad-todomoda-isadora-neuquen-en-neuquen-8E9865B5566CBFE261373E686DCF3405', entry: true },
      { title: 'Asesora de ventas, temporada de Navidad (Todomoda · Isadora)', place: 'Interior', detail: 'Salta', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-asesora-de-ventas-temporada-navidad-todomoda-isadora-salta-en-salta-EEE79E8232C0635B61373E686DCF3405', entry: true },
      { title: 'Asesora de ventas, temporada de Navidad (Todomoda · Isadora)', place: 'Interior', detail: 'Mar del Plata', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-asesora-de-ventas-temporada-navidad-todomoda-isadora-mar-del-plata-en-mar-del-plata-C18C18EE588A550D61373E686DCF3405', entry: true },
      { title: 'Vendedor/a de isla de electrónica, $500.000', place: 'Interior', detail: 'Los Gallegos Shopping, Mar del Plata', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-vendedora-de-isla-de-electronica-los-gallegos-shopping-mar-del-plata-mar-del-plata-provincia-de-buenos-aires-en-mar-del-plata-C89DC83E764D0AFD61373E686DCF3405', entry: true },
    ] },
    portal: 'https://ar.computrabajo.com/trabajo-de-vendedora-shopping',
    countText: 'búsquedas nuevas para Navidad, Reyes y el verano',
    group: { by: 'place', title: 'Búsquedas por zona', text: 'Elegí las que te queden cerca: vivir en la zona es un filtro. Leé los requisitos de cada aviso.' },
    steps: [
      'Elegí el aviso que te quede cerca y tocá "Postularme".',
      'Cargá tu CV en PDF con tu disponibilidad arriba de todo: fines de semana, feriados, 24, 31 y 6 de enero.',
      'Contá la experiencia en caja y atención al público, aunque sea en el negocio familiar o vendiendo por Instagram.',
      'Postulate cuanto antes: las búsquedas de fiestas y verano se llenan rápido.',
    ],
    more: 'Avisos de Computrabajo publicados en los últimos 7 días, revisados el 07/12/2026. Los sueldos son los que figuran en cada aviso.',
  },
  seguridad: {
    name: 'seguridad privada',
    legalName: 'las empresas de seguridad',
    logo: '/img/empresas/seguridad.png',
    logoSize: [1000, 600],
    heading: 'Trabajar de vigilador/a',
    intro: 'Hay 98 búsquedas de vigilador abiertas y 38 no piden experiencia. En la provincia de Buenos Aires la ley pide 21 años, el curso de vigilador y la credencial habilitante, y muchas empresas dan la capacitación.',
    source: { kind: 'links', checked: '18/11/2026', openings: [
      { title: 'Vigiladores con ingreso inmediato', place: 'CABA', detail: 'Residentes en CABA', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-en-neyer-estamos-en-busca-de-vigiladores-con-ingreso-inmediato-si-residis-en-caba-sumate-a-nuestro-equipo-en-villa-crespo-3FF5431B04945E9361373E686DCF3405', entry: true },
      { title: 'Guardias y vigiladores para centros comerciales e hipermercados', place: 'CABA', detail: 'Villa Devoto', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-guardias-y-vigiladores-de-seguridad-zonacaba-centros-comerciales-hipermercados-en-villa-devoto-AF0C4E10F95317D661373E686DCF3405', entry: true },
      { title: 'Guardias de seguridad (Securitas · Securion), 5 vacantes', place: 'Zona Norte', detail: 'Escobar · capacitación a cargo de la empresa', posted: '', url: 'https://www.bumeran.com.ar/empleos/guardias-de-seguridad-zona-secobar-securitas-argentina-2191229.html', entry: true },
      { title: 'Vigilador/a', place: 'Zona Norte', detail: 'Exaltación de la Cruz (Cardales)', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-vigiladora-zona-exaltacion-de-la-cruz-cardales-en-pilar-AC715C42A132F90661373E686DCF3405', entry: true },
      { title: 'Vigilador, sin experiencia', place: 'Zona Norte', detail: 'Zárate', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-vigilador-zona-zarate-en-floresta-3E805AD92C07F8DB61373E686DCF3405', entry: true },
      { title: 'Vigilador/personal de seguridad, ingreso inmediato', place: 'Zona Norte', detail: 'Zona Norte', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-vigiladorpersonal-de-seguridad-ingreso-inmediato-zona-norte-en-villa-crespo-B7F6B4171B0DFF3661373E686DCF3405', entry: true },
      { title: 'Vigilador general', place: 'Zona Oeste', detail: 'Luján', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-vigilador-general-en-lujan-649D43EC0BB59EBF61373E686DCF3405', entry: true },
      { title: 'Vigilador, sin experiencia', place: 'Zona Oeste', detail: 'General Rodríguez', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-vigilador-zona-general-rodriguez-en-almagro-A891FD9FD976D7F561373E686DCF3405', entry: true },
      { title: 'Vigilador general, sin experiencia', place: 'Zona Sur', detail: 'Canning (Ezeiza)', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-vigilador-general-personal-de-seguridad-para-canning-en-ezeiza-D0D22B24C91C19CB61373E686DCF3405', entry: true },
      { title: 'Guardias de seguridad (Securitas)', place: 'Interior', detail: 'Funes, Santa Fe', posted: '', url: 'https://www.bumeran.com.ar/empleos/guardias-de-seguridad-zona-funes-santa-fe-securitas-argentina-2191046.html', entry: true },
      { title: 'Vigilador', place: 'Interior', detail: 'Santa Fe', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-vigilador-jornada-completa-en-santa-fe-7C33FE00405E8ED861373E686DCF3405', entry: true },
      { title: 'Vigilador, sin experiencia', place: 'Interior', detail: 'Córdoba', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-vigilador-vigilador-en-cordoba-B39AECEE4DA13C9E61373E686DCF3405', entry: true },
      { title: 'Vigilador', place: 'Interior', detail: 'Paraná', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-vigilador-parana-en-parana-CD50B89150C81D5161373E686DCF3405', entry: true },
      { title: 'Vigilador/a', place: 'Interior', detail: 'Cipolletti, Río Negro', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-vigiladora-guardia-en-cipolletti-51F416F9FAC12B6F61373E686DCF3405', entry: true },
    ] },
    portal: 'https://ar.computrabajo.com/trabajo-de-vigilador-sin-experiencia',
    countText: 'búsquedas de vigilador',
    group: { by: 'place', title: 'Búsquedas por zona', text: 'Elegí las que te queden cerca: casi todas piden vivir en la zona del objetivo. Leé los requisitos de cada aviso.' },
    steps: [
      'Elegí el aviso de tu zona y tocá "Postularme".',
      'Tené a mano el analítico del secundario y, si lo tenés, el curso de vigilador y la credencial.',
      'Cargá tu CV en PDF con tu disponibilidad para turnos rotativos, noches y fines de semana.',
      'Si no tenés el curso, buscá avisos con "capacitación a cargo de la empresa". Nunca pagues por un puesto.',
    ],
    more: 'Requisitos según la Ley 12.297 de la Provincia de Buenos Aires (cada provincia tiene su norma). Avisos revisados el 18/11/2026; hay más en Computrabajo, buscando "vigilador sin experiencia".',
  },
  // Read one by one on 28/12/2026 on DOTA's own portal (dota.pandape.computrabajo.com), which keeps 262 postings
  // listed, many of them months old: only the 10 that Computrabajo also shows as active are here. Don't add up their "puestos". Salaries: gross monthly, as published.
  dota: {
    name: 'DOTA',
    legalName: 'el Grupo DOTA',
    logo: '/img/empresas/dota.png',
    logoSize: [1000, 600],
    heading: 'Trabajar en DOTA: no es solo para choferes',
    intro: 'El grupo de colectivos DOTA busca inspectores con secundario completo (el aviso no pide registro profesional), gente de oficio para su taller y su carrocería, y conductores con licencia D3 o D22. Todos los links van a su portal oficial de empleos.',
    source: { kind: 'links', checked: '28/12/2026', openings: [
      ['Inspector/a', 'Sin registro profesional', 'Nueva Pompeya · secundario completo · $1.400.000 a $1.500.000 brutos', 14484052],
      ['Inspector/a zona Lomas de Zamora', 'Sin registro profesional', 'Lomas de Zamora y La Boca · secundario completo · $1.400.000 a $1.500.000 brutos', 14223565],
      ['Personal de carrocería', 'Oficios de taller y carrocería', 'Lomas de Zamora · chapistas, fibreros, soldadores y pintores · la experiencia suma', 14223266],
      ['Electricista automotriz', 'Oficios de taller y carrocería', 'Nueva Pompeya', 14308824],
      ['Electricista automotor', 'Oficios de taller y carrocería', 'José León Suárez · con experiencia · $1.600.000 a $1.650.000 brutos', 14034091],
      ['Conductor/a', 'Con licencia profesional D3 o D22', 'Nueva Pompeya · primaria · $1.900.000 a $2.000.000 brutos', 14448975],
      ['Conductor/a', 'Con licencia profesional D3 o D22', 'Lomas de Zamora · primaria · $1.900.000 a $2.000.000 brutos', 14448952],
      ['Conductor/a', 'Con licencia profesional D3 o D22', 'Mataderos · primaria', 14223461],
      ['Conductor/a (otro aviso)', 'Con licencia profesional D3 o D22', 'Nueva Pompeya · primaria', 14223430],
      ['Maniobrista', 'Con licencia profesional D3 o D22', 'Nueva Pompeya · con experiencia · $1.300.000 a $1.400.000 brutos', 14398643],
    ].map(([title, place, detail, id]) => ({ title: String(title), place: String(place), detail: String(detail), posted: '', url: `https://dota.pandape.computrabajo.com/Detail/${id}`, entry: true })) },
    portal: 'https://dota.pandape.computrabajo.com/Vacancies',
    countText: 'búsquedas',
    group: { by: 'place', first: 'Sin registro profesional', title: 'Elegí según lo que tenés', text: 'Los sueldos son brutos por mes, los que publica cada aviso. Son las 10 búsquedas que figuran activas en los portales; en el portal oficial hay más, pero muchas son viejas.' },
    steps: [
      'Elegí el aviso y tocá "Aplicar a este proceso" en el portal oficial.',
      'Para inspector piden el analítico del secundario "en mano": buscalo antes de postularte.',
      'Para conducir necesitás la licencia profesional D3 o D22. Ponela arriba de todo en tu CV, con la fecha de vencimiento.',
      '¿No la tenés? La clase D se saca desde los 21 años, con un año de licencia B, certificado de antecedentes penales, psicofísico, curso y examen. Preguntá los pasos en tu municipio.',
      'También reciben CV en cv@dota.com.ar o en Ministro Brin 1279, CABA, según su sitio oficial.',
    ],
    more: 'Si sos mujer y tenés la licencia D2 o D3, también podés anotarte gratis en el registro nacional de aspirantes a choferes de colectivo (argentina.gob.ar). Postularse es gratis: si alguien te cobra por entrar a DOTA, es una estafa.',
  },
  // Read one by one on 28/12/2026 on DEGASA's own portal (it runs KFC and Wendy's). Rolling recruitment: many postings are months
  // old, so never add up the "20 puestos" each one declares. The store name comes from inside each posting.
  kfc: {
    name: 'KFC',
    legalName: 'KFC Argentina',
    logo: '/img/empresas/kfc.png',
    logoSize: [1000, 600],
    heading: 'Trabajar en KFC sin experiencia',
    intro: 'KFC tiene 31 búsquedas para sus locales en el portal oficial de empleos. Piden secundario, son part time y no hace falta experiencia: capacitan. Además hay un programa de primer empleo para chicos y chicas de 16 y 17 años que siguen en el colegio.',
    source: { kind: 'links', checked: '28/12/2026', openings: [
      ['Programa para 16 y 17 años', 'Primer empleo (16 y 17 años)', 'Palermo · 6 meses, con el colegio en curso', 13129073],
      ['KFC Güemes', 'CABA', 'Palermo', 12044319],
      ['KFC Palermo', 'CABA', 'Palermo', 12678281],
      ['KFC Recoleta Mall', 'CABA', 'Recoleta', 10545225],
      ['KFC Recoleta Mall (aplicación rápida)', 'CABA', 'Recoleta', 12429723],
      ['KFC Florida', 'CABA', 'San Nicolás, Microcentro', 11709578],
      ['KFC Florida (aplicación rápida)', 'CABA', 'San Nicolás, Microcentro', 11688202],
      ['KFC Cabildo', 'CABA', 'Colegiales', 11117445],
      ['KFC Cabildo', 'CABA', 'Núñez', 12678370],
      ['KFC Beiró', 'CABA', 'Villa Devoto', 12044501],
      ['KFC Liniers', 'CABA', 'Liniers', 12678382],
      ['KFC Balvanera', 'CABA', 'Balvanera · suma tener escuela técnica', 13045056],
      ['KFC Merlo', 'Gran Buenos Aires', 'Merlo', 11913367],
      ['KFC Pilar', 'Gran Buenos Aires', 'Pilar', 13140526],
      ['KFC Tortuguitas', 'Gran Buenos Aires', 'Tortuguitas', 12678412],
      ['KFC Garín', 'Gran Buenos Aires', 'Garín · suma tener escuela técnica', 13002943],
      ['KFC Plaza Moreno', 'La Plata y el resto del país', 'La Plata', 13890668],
      ['KFC Mar del Plata', 'La Plata y el resto del país', 'Mar del Plata', 14057956],
      ['KFC Bahía Blanca', 'La Plata y el resto del país', 'Bahía Blanca', 13981831],
      ['KFC Portal Rosario', 'La Plata y el resto del país', 'Rosario', 12678021],
      ['KFC Portal Rosario (otro aviso)', 'La Plata y el resto del país', 'Rosario', 11316912],
      ['KFC Portal Rosario (aplicación rápida)', 'La Plata y el resto del país', 'Rosario', 12677985],
      ['KFC Paseo Libertad', 'La Plata y el resto del país', 'Rosario', 12429876],
      ['KFC Del Siglo', 'La Plata y el resto del país', 'Rosario', 12678242],
      ['KFC Santa Fe', 'La Plata y el resto del país', 'Santa Fe', 10248270],
      ['KFC Córdoba', 'La Plata y el resto del país', 'Córdoba', 12429904],
      ['KFC Córdoba (otro aviso)', 'La Plata y el resto del país', 'Córdoba', 10669818],
      ['KFC Paseo del Jockey', 'La Plata y el resto del país', 'Córdoba', 12619698],
      ['KFC Mendoza', 'La Plata y el resto del país', 'Guaymallén, Mendoza', 11965106],
      ['KFC San Juan', 'La Plata y el resto del país', 'San Juan', 10206667],
      ['KFC Santiago del Estero', 'La Plata y el resto del país', 'Santiago del Estero', 13472341],
    ].map(([title, place, detail, id]) => ({ title: String(title), place: String(place), detail: String(detail), posted: '', url: `https://degasa.pandape.computrabajo.com/Detail/${id}`, entry: true })) },
    portal: 'https://degasa.pandape.computrabajo.com/',
    countText: 'búsquedas',
    group: { by: 'place', first: 'Primer empleo (16 y 17 años)', title: 'Elegí tu zona', text: 'Atención al público y cocina, en todos los casos. Toman gente de forma continua: un aviso con fecha vieja puede seguir abierto.' },
    steps: [
      'Elegí el aviso del local que te quede más cerca y tocá "Aplicar a este proceso".',
      'Tené a mano tu CV actualizado: zona donde vivís, secundario, cursos y disponibilidad horaria.',
      'Poné que podés trabajar en turnos rotativos, fines de semana y feriados: lo piden todos los avisos de los locales.',
      '¿No hay aviso en tu zona? En el mismo portal, abajo de todo, está el botón "Enviar CV".',
      'Si tenés 16 o 17 años, vas a necesitar el certificado de alumno regular y la autorización de tu mamá, papá o tutor.',
    ],
    more: 'El portal es de DEGASA, la empresa que maneja KFC y Wendy\'s en Argentina. KFC avisa que nunca pide plata para entrar a trabajar: si alguien te cobra, es una estafa.',
  },
  // Checked one by one on 28/12/2026 (Computrabajo, postings of the last 15 days, only temporary contracts: summer season,
  // holiday cover or "eventual"): re-check before promoting again, postings close. The hotel salaries are the UTHGRA-FEHGRA
  // agreement of 16/12/2026 (iProfesional, Ladevi, Ignacio Online), still waiting for its official approval.
  temporada: {
    name: 'temporada de verano',
    legalName: 'los avisos de temporada',
    logo: '/img/empresas/temporada.png',
    logoSize: [1000, 600],
    heading: 'Trabajo de temporada: verano 2027',
    intro: 'En enero mucha gente se va de vacaciones y las empresas toman personal para cubrirla: cajeros/as, repositores/as, limpieza, hoteles y balnearios. Son contratos eventuales o de temporada, y varios van del 2 de enero a fines de marzo, 4 días por semana.',
    source: { kind: 'links', checked: '28/12/2026', openings: [
      ['Cajeros/as y repositores/as, cubrir vacaciones', 'CABA', 'Villa Lugano y Liniers · del 2/1 a fines de marzo, 4 días por semana', 'cajeros-y-repositores-eventual-p-cubrir-vacaciones-zona-v-lugano-y-liniers-en-villa-lugano-CC476695D19A65C161373E686DCF3405'],
      ['Cajeros/as y repositores/as, cubrir vacaciones', 'CABA', 'Recoleta · 3 meses, 4 días por semana de 6 horas', 'cajerosas-y-repositores-para-cubrir-vacaciones-zona-caba-en-recoleta-855EA2FE5ECF8D7361373E686DCF3405'],
      ['Guardavidas para hotel ($1.200.000)', 'CABA', 'Puerto Madero · de 25 a 50 años', 'guardavidas-para-hoteles--zona-caba-en-puerto-madero-89E55EC9749E8AB861373E686DCF3405'],
      ['Bachero/a para hotel ($700.000)', 'CABA', 'Belgrano · full time', 'bacherosas-para-hoteles-zona-caba-en-belgrano-9AA8842781534A5E61373E686DCF3405'],
      ['Mucamas para hotel 5 estrellas', 'CABA', 'Puerto Madero · turnos rotativos', 'mucamas-en-puerto-madero-5E973368BF2C7C2361373E686DCF3405'],
      ['Mucamas/os para hotel 5 estrellas', 'CABA', 'Retiro · pide experiencia en hoteles', 'mucama-para-hotel-5-estrellas-caba-en-retiro-78A860BBF298D86F61373E686DCF3405'],
      ['Valet parking para hotel', 'CABA', 'Recoleta · con licencia de conducir', 'valet-parking-para-hotel-5-estrellas-caba-en-recoleta-319B2D38F0943ECC61373E686DCF3405'],
      ['Maleteros/as en el puerto, hasta marzo', 'CABA', 'Retiro · equipaje de buques de pasajeros', 'maleterosas-zona-puerto-retiro-en-retiro-B8CDEDCD098844A361373E686DCF3405'],
      ['Recepcionista eventual de verano ($600.000)', 'CABA', 'Monserrat · coberturas de lunes a viernes', 'recepcionista-eventual-verano-capital-federal-en-monserrat-420BF2DC8572BC3461373E686DCF3405'],
      ['Cajeros/as y repositores/as, cubrir vacaciones', 'GBA Oeste', 'La Tablada y San Justo · del 2/1 a fines de marzo, 4 días por semana', 'cajeros-y-repositores-eventual-p-cubrir-vacaciones-zona-la-tablada-y-san-justo-en-san-justo-37D4A67BDD4C6CFF61373E686DCF3405'],
      ['Repositores/as, cubrir vacaciones', 'GBA Oeste', 'San Justo · hasta fines de marzo, 4 días por semana, de 7 a 13', 'repositores-eventual-p-cubrir-vacaciones-zona-san-justo-en-san-justo-85ADFF80EC29DB6061373E686DCF3405'],
      ['Cajeros/as y repositores/as, cubrir vacaciones', 'GBA Oeste', 'Ituzaingó y Morón · del 2/1 a fines de marzo, 4 días por semana', 'cajeros-y-repositores-eventual-p-cubrir-vacaciones-zona-ituzaingo-y-moron-en-ituzaingo-2B0BF115F262623161373E686DCF3405'],
      ['Cajeros/as y repositores/as temporarios', 'GBA Oeste', 'Supermercado en Moreno · part time, la experiencia no es obligatoria', 'cajerosas-y-repositoresas-temporarios-part-time-eventual-moreno-en-moreno-5FFC726C067B2CBE61373E686DCF3405'],
      ['Cajeros/as y repositores/as, cubrir vacaciones', 'GBA Sur', 'Canning y Monte Grande · del 2/1 a fines de marzo, 4 días por semana', 'cajeros-y-repositores-eventual-p-cubrir-vacaciones-zona-canning-y-monte-grande-en-monte-grande-5E424E36B4BB509861373E686DCF3405'],
      ['Cajeros/as part time, cubrir vacaciones', 'GBA Sur', 'Avellaneda · pide experiencia en caja de hipermercado', 'cajero-cubre-vacaciones-part-time-gba-sur-y-caba-en-avellaneda-A90DB9BCFE8ABFC761373E686DCF3405'],
      ['Operarios/as de limpieza, cubrir vacaciones', 'GBA Sur', 'Cañuelas · de 20 a 40 años, con experiencia', 'operariosas-de-limpieza--cobertura-vacaciones-canuelas-en-canuelas-4C557A8E5780219C61373E686DCF3405'],
      ['Cajeros/as, cubrir vacaciones', 'GBA Norte', 'Supermercado en Escobar · con curso de manipulación de alimentos', 'cajero-eventual-con-curso-de-manipulacion-de-alimentos-zona-escobar-por-cobertura-de-vacaciones-en-escobar-056739D4FEDEC03E61373E686DCF3405'],
      ['Operarios/as de limpieza, cubrir vacaciones', 'GBA Norte', 'Pilar · de 20 a 40 años, con experiencia', 'operariosas-de-limpieza--cobertura-vacaciones-en-pilar-6A36AD99CA75CC6861373E686DCF3405'],
      ['Limpieza, maestranza, cocina y mantenimiento por temporada', 'GBA Norte', 'Talar, Tortuguitas y Pilar · cubrir vacaciones, con posible extensión', 'personal-de-mantenimiento-limpieza-y-servicios-generales-por-temporada-zona-norte-en-tortuguitas-9544DB7F583ABEC761373E686DCF3405'],
      ['Camarero/a eventual para hotel', 'GBA Norte', 'Pilar · 1 a 2 años de experiencia', 'camareroa-para-importante-hotel-zona-pilar-eventual-en-pilar-3DF9334CC078A57F61373E686DCF3405'],
      ['Camarero/a eventual', 'GBA Norte', 'Pilar · con curso de manipulación de alimentos', 'camareroa-eventual-para-zona-pilar-en-pilar-8E6F1EE6E4B1E2C661373E686DCF3405'],
      ['Repositores/as para el verano ($700.000)', 'Costa Atlántica', 'Mar de Ajó · part time, con movilidad propia y carnet de manipulación', 'repositores-externos-para-verano-mar-de-ajo-en-mar-de-ajo-E1B772785310809461373E686DCF3405'],
      ['Camarero/a y ayudante de cocina en un balneario', 'Costa Atlántica', 'Chapadmalal · todos los días de 10 a 19', 'balneario-en-chapadmalal-camarerocamarera-ayudante-de-cocina-empleada-para-vestuario-temporada-de-verano-todos-los-dias-de-10-a-19-en-mar-del-plata-335607950818A42861373E686DCF3405'],
      ['Cajero/a por temporada de vacaciones', 'Interior', 'Bahía Blanca · 6 horas, 4 días por semana', 'cajeroa-eventual-en-bahia-blanca-1E9856798576E4E961373E686DCF3405'],
      ['Repositor/a externo/a eventual', 'Interior', '9 de Julio, Buenos Aires · full time', 'repositor-externo-eventual-9-de-julio-9-de-julio-en-9-de-julio-CB7D76A5CB27917861373E686DCF3405'],
      ['Cajeros/as y repositores/as, cubrir vacaciones', 'Interior', 'Córdoba capital · del 2/1 al 31/3, 4 días por semana de 6 horas', 'cajeros-repositores-cubre-vacaciones-eventual-zona-cordoba-capital-av-juan-b-justo-y-av-r-carcano-en-cordoba-42F2C0A3AE6DE4FE61373E686DCF3405'],
      ['Repositores/as, cubrir vacaciones', 'Interior', 'Río Cuarto, Córdoba · del 2/1 al 31/3, 4 días por semana de 6 horas', 'repositores-cubre-vacaciones-eventual-zona-cordoba-capital-av-juan-b-justo-y-av-r-carcano-en-rio-cuarto-CBC5FE0184EF4B2361373E686DCF3405'],
      ['Cajeros/as part time por temporada', 'Interior', 'Supermercado en Rivera Indarte, Córdoba', 'cajerosas-part-time-para-zona-rivera-indarte-cordoba-en-cordoba-605E85EEA75DC84661373E686DCF3405'],
      ['Repositor/a externo/a, 3 meses', 'Interior', 'Villa Carlos Paz, Córdoba · part time, con movilidad propia', 'repositor-externo-carlos-paz-repositor-externo-en-villa-carlos-paz-0A66E66A95AEA59E61373E686DCF3405'],
      ['Cajeros/as part time por el verano', 'Interior', 'Supermercado en San Francisco, Córdoba · la experiencia no es obligatoria', 'cajerosas-part-time-por-temporada-de-verano-importante-supermercado-zona-san-francisco-cordoba-ingreso-inmediato-en-san-francisco-21BD653CE54A780961373E686DCF3405'],
      ['Cajero/a eventual part time', 'Interior', 'Alta Gracia, Córdoba · con carnet de manipulación de alimentos', 'cajeroa-part-time-con-carnet-de-manipulacion-de-alimentosreq209795-eventual-alta-gracia-cordoba-en-alta-gracia-010634E5CA3811F961373E686DCF3405'],
      ['Repositores/as externos/as, cubrir vacaciones', 'Interior', 'Rosario · con licencia de conducir', 'repositores-externos-eventual-para-cobertura-de-vacaciones-en-rosario-DF0D07BD87123AB461373E686DCF3405'],
      ['Cajeros/as, cubrir vacaciones', 'Interior', 'Supermercado en Larroque, Entre Ríos · con carnet de manipulación', 'cajero-por-cobertura-de-vacaciones-con-carnet-manipulacion-de-alimentos-villa-larroque-entre-rios-en-larroque-0163E06E1444A1BE61373E686DCF3405'],
      ['Repositor/a para el verano ($1.000.000)', 'Interior', 'San Juan capital · con movilidad propia y carnet de manipulación', 'repositor-para-temporada-de-verano-en-supermercados-san-juan-en-san-juan-AB9B7E91543F6D1461373E686DCF3405'],
      ['Repositores/as de rotisería, part time', 'Interior', 'Supermercado en Neuquén', 'repositoresas-sector-rotiseria-eventual-supermercado-neuquen-en-neuquen-16C16415249F6E4661373E686DCF3405'],
      ['Limpieza y maestranza, cubrir vacaciones', 'Interior', 'Neuquén capital · de 9 a 13', 'operaria-de-limpieza-y-maestranza-por-cobertura-de-vacaciones-zona-neuquen-capital-eventual-en-neuquen-1E937E8D9B84C48D61373E686DCF3405'],
    ].map(([title, place, detail, slug]) => ({ title, place, detail, posted: '', url: `https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-${slug}`, entry: true })) },
    portal: 'https://ar.computrabajo.com/trabajo-de-temporada',
    countText: 'búsquedas de temporada para el verano',
    group: { by: 'place', title: 'Búsquedas por zona', text: 'Elegí las que te queden cerca: vivir en la zona es un filtro. Leé los requisitos de cada aviso.' },
    steps: [
      'Elegí el aviso que te quede cerca y tocá "Postularme".',
      'Cargá tu CV en PDF con tu disponibilidad arriba de todo: ingreso inmediato, fines de semana y feriados.',
      'Contá tu experiencia en caja, reposición o atención al público, aunque sea en un kiosco o el negocio familiar.',
      'Si tenés el carnet de manipulación de alimentos, ponelo: varios avisos lo piden.',
      'Antes de aceptar, preguntá si es en blanco, las horas, los francos y hasta cuándo es el contrato.',
    ],
    more: 'Avisos de Computrabajo publicados en los últimos 15 días, revisados uno por uno el 28/12/2026. Los sueldos son los que figuran en cada aviso.',
  },
  // Checked by hand on 07/12/2026 (Computrabajo "heladería", only postings of the last 7 days and only counter, production
  // and store jobs, no office ones): re-check before promoting again, postings close.
  heladerias: {
    name: 'heladerías',
    legalName: 'las heladerías',
    logo: '/img/empresas/heladerias.png',
    logoSize: [1000, 600],
    heading: 'Trabajar en una heladería este verano',
    intro: 'Las heladerías suman gente para el verano: atención en el mostrador, heladeros/as, cafetería y producción. Los sueldos publicados van de $650.000 a $1.600.000 por mes, y casi todas piden experiencia en atención al público (sirve la de un kiosco, un comercio o el negocio familiar).',
    source: { kind: 'links', checked: '07/12/2026', openings: [
      { title: 'Despachante de mostrador ($1.100.000)', place: 'CABA', detail: 'Heladería y cafetería en Palermo', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-despachante-de-mostrador-heladeriacafeteria-en-palermo-67CE3A9DF80AE5B161373E686DCF3405', entry: true },
      { title: 'Atención al cliente en heladería ($999.999)', place: 'CABA', detail: 'Palermo, hasta 30 años', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-atencion-al-cliente-heladeria-en-palermo-852F7D87BF5CAE9461373E686DCF3405', entry: true },
      { title: 'Heladero/a, cafetero/a, minutero/a y mozos', place: 'CABA', detail: 'Cadena de heladerías, Caballito · turnos rotativos, de 18 a 33 años', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-heladerocafeterominuteromozos-para-importante-cadena-de-heladeria-y-cafeteria-turnos-rotativos-caba-en-caballito-E6A52BB5A94F45E261373E686DCF3405', entry: true },
      { title: 'Barista y heladero/a', place: 'CABA', detail: 'Balvanera', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-barista-y-heladero-en-balvanera-0FA436B90CC21B5561373E686DCF3405', entry: true },
      { title: 'Heladero/a ($1.000.000)', place: 'CABA', detail: 'Zaza Tiramisú, Palermo', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-heladeroa-con-experiencia-palermo-en-palermo-AB964099B1D29B9161373E686DCF3405', entry: true },
      { title: 'Heladero/a ($760.000)', place: 'CABA', detail: 'Coihue Patagonia, Palermo', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-heladeroa-con-experiencia-en-palermo-790EA5342C866FDB61373E686DCF3405', entry: true },
      { title: 'Despachante de mostrador, turno noche ($650.000)', place: 'CABA', detail: 'Palermo, de 18 a 26 años', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-despachante-de-mostrador-heladeria-turno-noche-con-experiencia-en-palermo-BF0D79D738328EFF61373E686DCF3405', entry: true },
      { title: 'Encargado/a de heladería (de 17 a 1 h)', place: 'CABA', detail: 'Villa Crespo', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-encargado-heladeria-de-17-a-1-hs-con-experiencia-en-villa-crespo-0511072155A787FF61373E686DCF3405', entry: false },
      { title: 'Heladero/a, cafetero/a, minutero/a y mozos', place: 'GBA Sur', detail: 'Cadena de heladerías, Lanús · turnos rotativos, de 18 a 33 años', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-heladerocafeterominuteromozos-para-importante-cadena-de-heladeria-y-cafeteria-turnos-rotativos-en-lanus-FD7F0957E8F9DF2C61373E686DCF3405', entry: true },
      { title: 'Heladero/a y cafetero/a', place: 'GBA Sur', detail: 'Cadena de heladerías, Avellaneda · turnos rotativos, de 18 a 33 años', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-heladerocafetero-para-importante-cadena-de-heladeria-y-cafeteria-turnos-rotativos-en-avellaneda-21886B74BFC4E63D61373E686DCF3405', entry: true },
      { title: 'Atención al público en heladería ($1.500.000)', place: 'GBA Sur', detail: 'Ezeiza, turnos rotativos', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-atencion-al-publico-heladeria-turnos-rotativos-en-ezeiza-89E2824D120338EE61373E686DCF3405', entry: true },
      { title: 'Heladero/a ($1.500.000)', place: 'GBA Sur', detail: 'Ezeiza, turnos rotativos', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-heladeroa-turnos-rotativos-en-ezeiza-A143FAEF6CC7D22661373E686DCF3405', entry: true },
      { title: 'Heladero/a ($1.200.000)', place: 'GBA Sur', detail: 'Heladería y cafetería, Florencio Varela', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-heladeroa-heladeriacafeteria-en-florencio-varela-FA788B3B6853C04461373E686DCF3405', entry: true },
      { title: 'Vendedor/a de mostrador (franquicia Grido)', place: 'GBA Norte', detail: 'Pilar', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-vendedora-en-mostrador-y-atencion-al-cliente-heladeria-franquicia-de-heladeria-grido-pilar-en-pilar-A78D454AA6791B3961373E686DCF3405', entry: true },
      { title: 'Peón en fábrica de helados, sin experiencia ($1.111.111)', place: 'GBA Norte', detail: 'Garín', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-peon-fabrica-helados-en-garin-D085497FF89DC55561373E686DCF3405', entry: true },
      { title: 'Operario/a de producción y depósito', place: 'GBA Norte', detail: 'Heladería en Munro, full time', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-operario-de-produccion-y-deposito-heladeria-full-time-munro-en-munro-58A7DCEE7EEEBA3861373E686DCF3405', entry: true },
      { title: 'Heladero/a, atención y despacho ($1.600.000)', place: 'Interior', detail: 'Neuquén', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-heladeroa-atencion-al-cliente-y-despacho-de-helados-en-neuquen-D6C29491CB14716C61373E686DCF3405', entry: true },
      { title: 'Mozo/a de mostrador ($1.500.000)', place: 'Interior', detail: 'Heladería Pire, Neuquén', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-mozo-de-mostrador-turno-tarde-noche-con-experiencia-en-neuquen-3279A2488B03E94661373E686DCF3405', entry: true },
      { title: 'Heladero/a de mostrador ($1.200.000)', place: 'Interior', detail: 'Mendoza, turno tarde y noche', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-heladeroa-con-experiencia-para-servir-helados-en-mostrador-disponibilidad-turno-tarde-y-noche-en-mendoza-803C06D9C529BF4E61373E686DCF3405', entry: true },
      { title: 'Heladero/a, anfitrión/a', place: 'Interior', detail: 'Bahía Blanca', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-heladeroa-anfitriona-de-experiencia-en-bahia-blanca-1783247361AF1EA061373E686DCF3405', entry: true },
      { title: 'Atención al público en panadería, cafetería y heladería ($906.000)', place: 'Interior', detail: 'Villa Carlos Paz, Córdoba', posted: '', url: 'https://ar.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-personal-de-atencion-al-publico-polifuncional-panaderia-cafeteria-y-heladeria-en-villa-carlos-paz-60E8735FBC6CB4E461373E686DCF3405', entry: true },
    ] },
    portal: 'https://ar.computrabajo.com/trabajo-de-heladeria',
    countText: 'búsquedas en heladerías para el verano',
    group: { by: 'place', title: 'Búsquedas por zona', text: 'Elegí las que te queden cerca: vivir en la zona es un filtro. Leé los requisitos de cada aviso.' },
    steps: [
      'Elegí el aviso que te quede cerca y tocá "Postularme".',
      'Cargá tu CV en PDF con tu disponibilidad arriba de todo: tardes, noches, fines de semana y feriados (el pico es de 18 a 24).',
      'Contá tu experiencia en atención al público y caja, aunque sea en un kiosco, un comercio o el negocio familiar.',
      'Postulate cuanto antes: las heladerías arman el equipo antes de enero.',
    ],
    more: 'Avisos de Computrabajo publicados en los últimos 7 días, revisados el 07/12/2026. Los sueldos son los que figuran en cada aviso.',
  },
  // Checked by hand on 08/12/2026: parquedelacosta.com.ar/contacto ("Trabajá con nosotros: envíanos un mail con tu
  // curriculum vitae a empleos@parquedelacosta.com.ar"). The 7 areas are the ones of its summer 2026-2027 call, as
  // reported by C5N and Quepasa (29/10/2026). It publishes no openings list: each "Postularme" opens a mail to that
  // address with the area in the subject. Re-check the address before promoting again.
  parquedelacosta: {
    name: 'el Parque de la Costa',
    legalName: 'el Parque de la Costa',
    logo: '/img/empresas/parquedelacosta.png',
    logoSize: [600, 400],
    heading: 'Trabajar en el Parque de la Costa este verano',
    intro: 'El Parque de la Costa (Tigre, junto a la estación Delta del Tren de la Costa) busca gente para la temporada de verano en 7 áreas. No tiene un portal con avisos: se postula mandando el CV por mail a empleos@parquedelacosta.com.ar, la dirección de "Trabajá con nosotros" de su web oficial.',
    source: { kind: 'links', checked: '08/12/2026', openings: [
      ['Atención al visitante', 'Recepción y ayuda al público en el parque'],
      ['Gastronomía', 'Locales de comida y kioscos del parque'],
      ['Operación de juegos', 'Manejo y control de las atracciones'],
      ['Logística', 'Movimiento de mercadería y abastecimiento'],
      ['Limpieza', 'Orden y limpieza del predio'],
      ['Mantenimiento', 'Mantenimiento de juegos e instalaciones'],
      ['Animación', 'Shows, personajes y actividades para las familias'],
    ].map(([area, detail]) => ({ title: area, place: 'Tigre', detail, posted: '', url: `mailto:empleos@parquedelacosta.com.ar?subject=${encodeURIComponent(`CV - ${area}`)}`, entry: true })) },
    portal: 'https://www.parquedelacosta.com.ar/contacto/',
    countText: 'áreas con búsqueda para el verano',
    group: { by: 'entry', entry: /./, title: 'Las 7 áreas que busca', text: 'Tocá "Postularme" en el área que te interesa: se abre un mail a empleos@parquedelacosta.com.ar con el asunto listo. Adjuntá tu CV en PDF.' },
    steps: [
      'Elegí el área que más te guste (podés mandar uno por área, sin repetir el mismo mail).',
      'Escribí en el asunto "CV - el área - tu nombre y apellido", así lo derivan rápido.',
      'En el cuerpo, 3 líneas: quién sos, el puesto, tu disponibilidad (fines de semana y feriados suman) y desde dónde viajás.',
      'Adjuntá tu CV en PDF con tu nombre en el archivo, no una foto: sin CV no hay entrevista.',
    ],
    more: 'Dirección de "Trabajá con nosotros" de su web oficial, revisada el 08/12/2026. El parque no publica cantidad de vacantes, requisitos ni sueldos.',
  },
  // Live from its Workday portal (empleos.toyota.com.ar), Zárate and Martínez only: the same site lists Brazil. On
  // 18/12/2026 its 5 openings were for professionals and none for plant operators, so signing up for the alert is the
  // point of the page: the first operator posting goes out by email on its own. New plant: Toyota's newsroom (16/11/2026);
  // jobs: argentina.gob.ar (3/12/2026).
  toyota: {
    name: 'Toyota',
    legalName: 'Toyota Argentina',
    logo: '/img/empresas/toyota.png',
    logoSize: [960, 720],
    heading: 'Trabajar en Toyota: se viene otra planta en Zárate',
    intro: 'Toyota anunció una planta nueva en Zárate. El proyecto calcula unos 3.600 puestos durante la obra y 2.600 directos e indirectos cuando funcione, desde 2030. La búsqueda de operarios todavía no abrió: anotate en las alertas, más abajo, y te aviso por mail cuando aparezca. Hoy su portal oficial tiene búsquedas para profesionales.',
    source: { kind: 'workday', host: 'https://toyota.wd503.myworkdayjobs.com', tenant: 'toyota', site: 'TLAC', locations: ['6d33ee27b47b01159ff978c648495e8e', '6d33ee27b47b01b93da675c64849598e'] },
    portal: 'https://empleos.toyota.com.ar/',
    countText: 'búsquedas abiertas',
    group: {
      by: 'entry', entry: /operari|operador|pool.*planta|team member/i, title: 'Operarios de planta', text: 'En sus búsquedas anteriores para la planta, el requisito fue el secundario completo.',
      empty: 'Hoy no hay ninguna búsqueda de operarios abierta en su portal oficial. Dejame tu mail en las alertas y te aviso cuando aparezca.', restTitle: 'Ingeniería y oficinas',
    },
    steps: [
      'Si te falta el secundario, empezá por ahí: el Plan FinEs es gratis y para mayores de 18. Averiguá la inscripción 2027 en tu distrito.',
      'Anotate en las alertas de esta página para enterarte cuando abra la búsqueda de operarios.',
      'Cuando aparezca, entrá a su portal oficial, creá tu usuario y cargá tu CV en PDF, sin columnas ni tablas.',
      'Poné bien a la vista tu título, tu zona, cómo llegás a Zárate y tu disponibilidad para turnos rotativos.',
    ],
    more: 'Las búsquedas son de su portal oficial, el mismo al que lleva "Trabajá con nosotros" de toyota.com.ar.',
  },
  // Checked by hand on 18/12/2026 in ivm.ar (courses are free, 18+, with or without experience; "las inscripciones para el
  // ciclo 2027 abrirán durante la segunda quincena de enero") and in each company's careers site (PAE 22 openings, Tecpetrol
  // 17). ivmEnrollment() adds the enrollment by itself when ivm.ar stops saying it is closed.
  decathlon: {
    name: 'Decathlon',
    legalName: 'Decathlon Argentina',
    logo: '/img/empresas/decathlon.png',
    logoSize: [880, 170],
    source: { kind: 'hiringroom', portal: 'https://grupone.hiringroom.com', brand: 'decathlon' },
    portal: 'https://grupone.hiringroom.com/portal/decathlon/jobs',
    countText: 'búsquedas abiertas',
    group: { by: 'place', title: 'Tienda por tienda', text: 'Los avisos de tienda piden secundario completo, más de un año en atención al cliente, ventas o caja, y que practiques algún deporte. La "Base de Talento" es para dejar tu CV para las próximas búsquedas.' },
    steps: [
      'Elegí la tienda que te quede cerca y tocá "Postularme": se abre su portal oficial.',
      'Leé los requisitos: el secundario completo y practicar un deporte son excluyentes.',
      'Poné en tu CV qué deporte hacés y desde cuándo, y tu experiencia atendiendo gente.',
      'Cargá tu CV en PDF, sin columnas ni tablas, para que el sistema lo lea bien.',
    ],
    more: 'Las búsquedas son de su portal oficial, el mismo al que lleva "Trabaja con nosotros" de decathlon.com.ar. Lo maneja Grupo One, que opera la marca en Argentina.',
  },
  petroleo: {
    name: 'petróleo',
    legalName: 'las petroleras',
    logo: '/img/empresas/petroleo.png',
    logoSize: [1000, 600],
    heading: 'Trabajar en el petróleo: cursos gratis y portales oficiales',
    intro: 'El Instituto Vaca Muerta, creado por la industria, da cursos gratis de operador/a en Neuquén: duran unos 4 meses y no piden experiencia. La inscripción 2027 abre en la segunda quincena de enero: anotate en las alertas, más abajo, y te aviso por mail. Para las búsquedas de las petroleras, estos son sus portales.',
    source: { kind: 'links', checked: '18/12/2026', openings: [
      { title: 'Cursos gratis de operador/a en Neuquén (Instituto Vaca Muerta)', place: 'Aprender el oficio', detail: 'Inscripción 2027: segunda quincena de enero', posted: '', url: 'https://ivm.ar/', entry: true },
      { title: 'Pan American Energy', place: 'Petroleras', detail: '22 búsquedas: técnicos, ingeniería y oficinas', posted: '', url: 'https://jobs.pan-american-energy.com/', entry: true },
      { title: 'Tecpetrol', place: 'Petroleras', detail: '17 búsquedas: técnicos, logística y oficinas', posted: '', url: 'https://careers.techint.com/Tecpetrol/go/Tecpetrol/3010800/', entry: true },
      { title: 'YPF', place: 'Petroleras', detail: 'Búsquedas, pasantías y jóvenes profesionales', posted: '', url: 'https://trabajar.ypf.com/', entry: true },
      { title: 'Pluspetrol', place: 'Petroleras', detail: 'Trabajá con nosotros', posted: '', url: 'https://www.pluspetrol.net/trabaja-con-nosotros', entry: true },
    ] },
    portal: 'https://ivm.ar/',
    countText: 'portales oficiales',
    group: { by: 'place', title: 'Por dónde empezar', text: 'Si no tenés experiencia, empezá por los cursos. Las petroleras publican sobre todo puestos técnicos y profesionales.' },
    steps: [
      'Fijate si cumplís lo que pide el instituto: ser mayor de 18, secundario completo o ciclo básico aprobado, manejo básico de compu e internet.',
      'Pensá si podés estar en Neuquén unos 4 meses: las prácticas son presenciales.',
      'Anotate en las alertas de esta página: te aviso cuando abra la inscripción.',
      'Mientras tanto, armá tu CV: en los campamentos también se busca gente de cocina, limpieza, vigilancia y transporte.',
    ],
    more: 'El curso da un certificado, no un puesto asegurado: este año pocos de los primeros 500 egresados habían conseguido trabajo, y después las empresas empezaron a tomar a 200, según el presidente de YPF. Los cursos son gratis: si alguien te cobra, es una estafa.',
  },
}

const ENTITIES: Record<string, string> = { amp: '&', quot: '"', '#39': "'", aacute: 'á', eacute: 'é', iacute: 'í', oacute: 'ó', uacute: 'ú', ntilde: 'ñ', Aacute: 'Á', Eacute: 'É', Iacute: 'Í', Oacute: 'Ó', Uacute: 'Ú', Ntilde: 'Ñ' }

function clean(text: string) {
  return text.replace(/&(\w+|#39);/g, (all, name: string) => ENTITIES[name] ?? all).replace(/\s+/g, ' ').trim()
}

/** One brand of a group (Decathlon, inside Grupo One): its page carries every opening as JSON, whole or escaped. */
async function hiringroomBrand(portal: string, brand: string): Promise<Opening[] | null> {
  const response = await fetch(`${portal}/portal/${brand}/jobs`, { next: { revalidate: 3600 } })
  if (!response.ok) return null
  const html = await response.text()
  const openings: Opening[] = []
  const card = /\\?"title\\?":\\?"([^"\\]+)\\?",\\?"hiringOrganization[\s\S]*?\\?"address\\?":\\?"([^"\\]*)\\?"[\s\S]*?\\?"datePosted\\?":\\?"(\d+)-(\d+)-(\d+)\\?",\\?"url\\?":\\?"([^"\\]+)/g
  for (const [, title, address, year, month, day, link] of html.matchAll(card)) {
    const url = link.replace(/^http:/, 'https:')
    if (openings.some((job) => job.url === url)) continue
    const place = [...new Set(clean(address).split(', '))].filter((part) => part !== 'Argentina').join(', ')
    openings.push({ title: clean(title), place: place || 'Varias sucursales', detail: '', posted: `${Number(day)}/${Number(month)}/${year}`, url, entry: true })
  }
  // The page always says how many it lists: with none read and no "0", its format changed.
  return openings.length || /de 0 vacantes/.test(html) ? openings : null
}

async function hiringroom(portal: string, entry: RegExp | null): Promise<Opening[] | null> {
  const openings: Opening[] = []
  for (let page = 1; page <= 10; page += 1) {
    const response = await fetch(`${portal}/jobs/index/${page}`, { next: { revalidate: 3600 } })
    if (!response.ok) return openings.length ? openings : null
    const html = await response.text()
    const cards = html.split('href="/jobs/get_vacancy/').slice(1)
    for (const card of cards) {
      const id = card.slice(0, 24)
      const title = clean(card.match(/name__vacancy">([^<]*)</)?.[1] ?? '')
      if (!title || openings.some((job) => job.url.endsWith(id))) continue
      const place = clean(card.match(/hr-Location-pin[^>]*><\/i>([^<]*)</)?.[1] ?? '').replace(/, Argentina$/, '')
      const posted = clean(card.match(/fs-12">([^<]*)<\/p>/)?.[1] ?? '')
      openings.push({ title, place: place || 'Varias sucursales', detail: '', posted, url: `${portal}/jobs/get_vacancy/${id}`, entry: entry?.test(title) ?? true })
    }
    const total = Number(html.match(/de (\d+) vacantes/)?.[1] ?? 0)
    if (!cards.length || openings.length >= total) break
  }
  return openings
}

type GenomaJob = { id: string; job_application: string; location_city: string | null; address: string | null; branches: string[] }

async function genoma(slug: string): Promise<Opening[] | null> {
  const response = await fetch(`https://api.genoma.work/api/v1/gamesandtests/${slug}/jobslisting/`, { next: { revalidate: 3600 } })
  if (!response.ok) return null
  const data = (await response.json()) as { jobapplications: GenomaJob[] }
  return data.jobapplications.map((job) => {
    // The one posting that holds every store lets people apply to several at once.
    const many = job.branches.length > 1
    const city = clean(job.location_city ?? '')
    return {
      title: many ? 'Varios locales a la vez' : clean(job.job_application),
      place: many || !city || city === 'Argentina' || city === 'Todas las ciudades' ? 'Varias zonas' : city,
      detail: clean(job.address ?? ''),
      posted: '',
      url: many ? `https://app.genoma.work/jobs/${slug}` : `https://app.genoma.work/startprocess/${job.id}/`,
      entry: true,
    }
  })
}

const KEEP_UPPER = new Set(['C', 'SR', 'SSR', 'JR', 'RRHH'])

/** "AUXILIAR C DE MANTENIMIENTO" -> "Auxiliar C de mantenimiento"; titles already in mixed case stay as they are. */
function sentenceCase(title: string) {
  if (title !== title.toUpperCase()) return title.replace(/\.$/, '')
  const words = title.toLowerCase().split(' ').map((word) => (KEEP_UPPER.has(word.toUpperCase()) ? word.toUpperCase() : word))
  return words.join(' ').replace(/^./, (first) => first.toUpperCase())
}

function stripTags(html: string) {
  return clean(html.replace(/<[^>]*>/g, ' ').replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, ''))
}

async function successfactors(host: string, company: string, entry: RegExp | null): Promise<Opening[] | null> {
  const response = await fetch(`${host}/career?company=${company}&career_ns=job_listing_summary&resultType=XML&rcm_site_locale=es_ES`, { next: { revalidate: 3600 } })
  if (!response.ok) return null
  const xml = await response.text()
  return xml.split('<Job>').slice(1).map((job) => {
    const raw = clean(job.match(/<JobTitle><!\[CDATA\[([^\]]*)\]\]>/)?.[1] ?? '')
    const id = job.match(/<ReqId>(\d+)</)?.[1] ?? ''
    const description = job.match(/<Job-Description><!\[CDATA\[([\s\S]*?)\]\]>/)?.[1] ?? ''
    // "AUXILIAR C DE OPERACIONES - Jujuy": the airport goes in the title; the rest say where in "Ubicación:".
    const [name, airport] = raw.split(/\s+-\s+/)
    // Some postings are just called "NIVEL 1": their first heading says what the job is.
    const heading = /^nivel \d/i.test(name) ? stripTags(description.match(/<h[12]>([^<]*)</)?.[1] ?? '') : ''
    const where = stripTags(description.match(/(?:Ubicaci[oó]n|Lugar de [Tt]rabajo)\s*:?\s*(?:<\/strong>)?\s*:?([^<]*)/)?.[1] ?? '')
    const title = heading || sentenceCase(name)
    return {
      title,
      place: airport ? `Aeropuerto de ${airport.replace(/^Rio /, 'Río ')}` : 'Buenos Aires',
      detail: airport ? '' : where,
      posted: '',
      url: `${host}/career?career_ns=job_listing&company=${company}&career_job_req_id=${id}&rcm_site_locale=es_ES`,
      entry: entry?.test(title) ?? true,
    }
  })
}

type WorkdayJob = { title: string; locationsText?: string; externalPath: string }

async function workday(source: Extract<Company['source'], { kind: 'workday' }>, entry: RegExp | null): Promise<Opening[] | null> {
  const openings: Opening[] = []
  // 20 is the most Workday returns per call.
  for (let offset = 0; offset < 200; offset += 20) {
    const ask = () => fetch(`${source.host}/wday/cxs/${source.tenant}/${source.site}/jobs`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ appliedFacets: { locations: source.locations }, limit: 20, offset, searchText: '' }), next: { revalidate: 3600 },
    })
    // It sometimes fails once (seen at build time), and the alerts by email depend on it: one more try.
    let response = await ask().catch(() => null)
    if (!response?.ok) {
      await new Promise((resolve) => setTimeout(resolve, 1500))
      response = await ask()
    }
    if (!response.ok) throw new Error(`Workday HTTP ${response.status}: ${(await response.text()).slice(0, 200)}`)
    const { jobPostings = [], total = 0 } = (await response.json()) as { jobPostings?: WorkdayJob[]; total?: number }
    for (const job of jobPostings) {
      const title = clean(job.title)
      const place = /^zarate$/i.test(job.locationsText ?? '') ? 'Zárate' : /^martinez$/i.test(job.locationsText ?? '') ? 'Martínez' : 'Zárate y Martínez'
      openings.push({ title, place, detail: '', posted: '', url: `${source.host}/es/${source.site}${job.externalPath}`, entry: entry?.test(title) ?? true })
    }
    if (jobPostings.length < 20 || (total && openings.length >= total)) break
  }
  return openings
}

/** The enrollment of the Instituto Vaca Muerta as one more opening, once its site stops saying that it is closed. */
async function ivmEnrollment(): Promise<Opening[]> {
  try {
    const response = await fetch('https://ivm.ar/', { next: { revalidate: 3600 } })
    const text = response.ok ? await response.text() : ''
    if (!/inscripciones/i.test(text) || /cerrad[ao]s?\b|abrir(?:á|a|&aacute;)n/i.test(text)) return []
    return [{ title: 'Inscripción a los cursos gratis de operador/a (Instituto Vaca Muerta)', place: 'Aprender el oficio', detail: 'Elegí el curso y anotate en su campus oficial', posted: '', url: 'https://alumnos.ivm.ar/cursos', entry: true }]
  } catch {
    return []
  }
}

/** The zones people pick for the job alerts (armadodecv.com/empleos#alertas). */
export const ZONES = ['CABA', 'GBA Norte', 'GBA Oeste', 'GBA Sur', 'Interior'] as const
export type Zone = (typeof ZONES)[number]

// Places as the portals and the hand-checked lists write them, without accents. Checked in this order: the first match wins.
const ZONE_WORDS: [Zone, RegExp][] = [
  ['CABA', /\b(caba|capital federal|ciudad (autonoma )?de buenos aires|aeroparque|palermo|belgrano|nunez|caballito|recoleta|microcentro|san nicolas|balvanera|abasto|villa crespo|saavedra|monserrat|retiro|almagro|floresta|flores|devoto|villa lugano|liniers|barracas|san telmo|puerto madero|colegiales|villa urquiza|once|constitucion|boedo|villa del parque|mataderos|parque patricios)\b/],
  ['GBA Norte', /\b(gba norte|zona norte|san isidro|vicente lopez|martinez|olivos|tigre|pilar|san fernando|escobar|boulogne|munro|garin|tortuguitas|malvinas argentinas|jose c\.? paz|nordelta|beccar|acassuso|don torcuato|zarate|campana|exaltacion de la cruz|cardales|benavidez|del viso|florida)\b/],
  ['GBA Oeste', /\b(gba oeste|zona oeste|moron|haedo|ituzaingo|castelar|merlo|moreno|la matanza|san justo|ramos mejia|hurlingham|tres de febrero|caseros|lujan|general rodriguez|padua|ciudadela|laferrere|gonzalez catan|san miguel)\b/],
  ['GBA Sur', /\b(gba sur|zona sur|avellaneda|lanus|lomas de zamora|quilmes|banfield|adrogue|almirante brown|berazategui|florencio varela|ezeiza|canning|esteban echeverria|monte grande|temperley|burzaco|wilde|bernal)\b/],
  ['Interior', /\b(interior|costa atlantica|cordoba|rosario|santa fe|mendoza|neuquen|salta|tucuman|mar del plata|la plata|bahia blanca|parana|chaco|resistencia|jujuy|bariloche|rio negro|cipolletti|corrientes|misiones|posadas|iguazu|san juan|san luis|santiago del estero|catamarca|la rioja|entre rios|chubut|comodoro|trelew|puerto madryn|ushuaia|tierra del fuego|santa cruz|rio gallegos|el calafate|la pampa|santa rosa|formosa|funes|carlos paz|tandil|rio cuarto|esquel|san rafael|villa mercedes|viedma|rio grande|termas de rio hondo)\b/],
]

/** The zone of an opening, or null when it doesn't say (several stores, a whole portal): those go to every zone. */
export function zoneOf(job: Pick<Opening, 'place' | 'detail'>): Zone | null {
  const text = `${job.place} ${job.detail}`.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
  return ZONE_WORDS.find(([, words]) => words.test(text))?.[0] ?? null
}

/** Short name of each job page, for the alert form and the emails ("Shoppings", "Starbucks"…). */
export const alertTopics = () => Object.entries(COMPANIES).map(([slug, company]) => ({
  slug, label: company.heading ? company.name.replace(/^./, (first) => first.toUpperCase()) : company.name,
}))

/** Why the last read of a portal failed, for /api/empleos. */
export const readErrors: Record<string, string> = {}

/** All open positions, or null when the portal doesn't answer (the page then links to the portal). */
export async function getOpenings(slug: string): Promise<Opening[] | null> {
  const company = COMPANIES[slug]
  if (!company) return null
  try {
    if (company.source.kind === 'links') return slug === 'petroleo' ? [...(await ivmEnrollment()), ...company.source.openings] : company.source.openings
    if (company.source.kind === 'genoma') return await genoma(company.source.slug)
    const entry = company.group.by === 'entry' ? company.group.entry : null
    if (company.source.kind === 'successfactors') return await successfactors(company.source.host, company.source.company, entry)
    if (company.source.kind === 'workday') return await workday(company.source, entry)
    if (company.source.brand) return await hiringroomBrand(company.source.portal, company.source.brand)
    return await hiringroom(company.source.portal, entry)
  } catch (error) {
    readErrors[slug] = String(error).slice(0, 300)
    return null
  }
}

/**
 * For the pages: the openings of the portal or, when it doesn't answer, the last ones job-alerts saved (3 days at most).
 * /api/empleos must keep using getOpenings: job-alerts would take the saved ones as just read.
 */
export async function getOpeningsOrLast(slug: string): Promise<Opening[] | null> {
  const openings = await getOpenings(slug)
  const company = COMPANIES[slug]
  if (openings || !company) return openings
  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/last_openings?p_slug=${slug}`, { headers: { apikey: SUPABASE_KEY }, next: { revalidate: 3600 } })
    if (!response.ok) return null
    const saved = (await response.json()) as Pick<Opening, 'title' | 'place' | 'detail' | 'url'>[]
    const entry = company.group.by === 'entry' ? company.group.entry : null
    return saved.length ? saved.map((job) => ({ ...job, detail: job.detail ?? '', posted: '', entry: entry?.test(job.title) ?? true })) : null
  } catch {
    return null
  }
}
