import type { Metadata } from 'next'
import Link from 'next/link'
import { BookOpen, Briefcase, ChevronRight, FileCheck2, Gift, Sparkles } from 'lucide-react'
import { WhatsAppIcon } from '@/components/whatsapp-icon'
import { whatsappUrl } from '@/lib/catalog'
import { pageMetadata } from '@/lib/seo'

export const metadata: Metadata = pageMetadata({ path: '/links', title: 'Links', description: 'Test ATS gratis, packs de CV, guías para tu búsqueda laboral y WhatsApp de Armado de CV.' })

const LINKS = [
  { href: '/test-ats', icon: FileCheck2, title: '¿Tu CV pasa los filtros?', text: 'Hacé el test ATS gratis en 1 minuto', tone: 'bg-rosa text-white', sub: 'text-white/85' },
  { href: '/empleos', icon: Briefcase, title: 'Búsquedas abiertas hoy', text: 'Grandes empresas con el link oficial para postularte', tone: 'bg-ciruela text-white', sub: 'text-white/80' },
  { href: '/empleos/kfc', icon: Briefcase, title: 'Trabajar en KFC', text: '31 búsquedas sin experiencia y un programa desde los 16', tone: 'bg-white text-ciruela', sub: 'text-piedra' },
  { href: '/empleos/temporada', icon: Briefcase, title: 'Trabajo de temporada: verano 2027', text: 'Cajeros, repositores, hoteles y balnearios, por zona', tone: 'bg-white text-ciruela', sub: 'text-piedra' },
  { href: '/empleos/dota', icon: Briefcase, title: 'Trabajar en DOTA', text: 'Inspectores, oficios y conductores, con el link oficial', tone: 'bg-white text-ciruela', sub: 'text-piedra' },
  { href: '/empleos/decathlon', icon: Briefcase, title: 'Trabajar en Decathlon', text: 'Vendedores en Abasto, Vicente López y Rosario', tone: 'bg-white text-ciruela', sub: 'text-piedra' },
  { href: '/empleos/toyota', icon: Briefcase, title: 'Toyota: la planta nueva de Zárate', text: 'Qué se sabe y cómo enterarte cuando busquen operarios', tone: 'bg-white text-ciruela', sub: 'text-piedra' },
  { href: '/empleos/petroleo', icon: Briefcase, title: 'Trabajar en el petróleo', text: 'Cursos gratis en Vaca Muerta y portales oficiales', tone: 'bg-white text-ciruela', sub: 'text-piedra' },
  { href: '/empleos/shoppings', icon: Briefcase, title: 'Trabajar en un shopping', text: 'Vendedores para las fiestas: avisos por zona', tone: 'bg-white text-ciruela', sub: 'text-piedra' },
  { href: '/empleos/parquedelacosta', icon: Briefcase, title: 'Trabajar en el Parque de la Costa', text: 'Las 7 áreas que busca para el verano y a dónde mandar el CV', tone: 'bg-white text-ciruela', sub: 'text-piedra' },
  { href: '/empleos/heladerias', icon: Briefcase, title: 'Trabajar en una heladería', text: 'Búsquedas para el verano por zona, con sueldos', tone: 'bg-white text-ciruela', sub: 'text-piedra' },
  { href: '/empleos/seguridad', icon: Briefcase, title: 'Trabajar de vigilador/a', text: 'Requisitos, curso y búsquedas por zona', tone: 'bg-white text-ciruela', sub: 'text-piedra' },
  { href: '/empleos/findeano', icon: Briefcase, title: 'Trabajos para las fiestas', text: 'Depósitos, supermercados y gastronomía: dónde postularte', tone: 'bg-white text-ciruela', sub: 'text-piedra' },
  { href: '/empleos/callcenters', icon: Briefcase, title: 'Trabajar en un call center', text: 'TP, Konecta y Atento: búsquedas y cómo postularte', tone: 'bg-white text-ciruela', sub: 'text-piedra' },
  { href: '/empleos/burgerking', icon: Briefcase, title: 'Trabajar en Burger King', text: 'Crew en más de 100 locales y cómo postularte', tone: 'bg-white text-ciruela', sub: 'text-piedra' },
  { href: '/empleos/laanonima', icon: Briefcase, title: 'Trabajar en La Anónima', text: 'Búsquedas abiertas en sus sucursales y cómo postularte', tone: 'bg-white text-ciruela', sub: 'text-piedra' },
  { href: '/empleos/aeropuertos', icon: Briefcase, title: 'Trabajar en Aeropuertos Argentina', text: 'Búsquedas abiertas en aeropuertos de todo el país y cómo postularte', tone: 'bg-white text-ciruela', sub: 'text-piedra' },
  { href: '/empleos/starbucks', icon: Briefcase, title: 'Trabajar en Starbucks', text: 'Búsquedas de barista local por local y cómo postularte', tone: 'bg-white text-ciruela', sub: 'text-piedra' },
  { href: '/#precios', icon: Sparkles, title: 'Packs de CV y LinkedIn', text: 'Tu CV moderno + CV ATS, desde $35.000', tone: 'bg-rosa text-white', sub: 'text-white/85' },
  { href: '/#guias', icon: BookOpen, title: 'Guías para tu búsqueda', text: 'LinkedIn, portales, filtros ATS · desde $5.900', tone: 'bg-white text-ciruela', sub: 'text-piedra' },
  { href: '/#etapas', icon: BookOpen, title: 'Guías según tu edad', text: 'A los 20, 30, 40 y 50+ · $12.000', tone: 'bg-white text-ciruela', sub: 'text-piedra' },
  { href: '/gratis', icon: Gift, title: 'Checklist gratis', text: 'Revisá tu CV en 10 minutos', tone: 'bg-white text-ciruela', sub: 'text-piedra' },
]

/** The Instagram bio link: the test, the packs and the guides in big buttons, instead of landing everyone on the home. */
export default function LinksPage() {
  return (
    <section className="bg-papel/60 px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-md">
        <p className="text-center font-script text-5xl leading-none text-rosa">Armado de CV</p>
        <p className="mt-2 text-center text-sm text-piedra">CVs que pasan los filtros y guías para tu búsqueda laboral</p>
        <ul className="mt-8 space-y-3">
          {LINKS.map(({ href, icon: Icon, title, text, tone, sub }) => (
            <li key={href}>
              <Link href={href} className={`flex items-center gap-4 rounded-[24px] px-5 py-4 shadow-[0_18px_36px_-28px_rgba(67,32,44,0.6)] transition-transform hover:-translate-y-0.5 ${tone}`}>
                <Icon className="h-6 w-6 shrink-0" />
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-base font-bold">{title}</span>
                  <span className={`block text-sm ${sub}`}>{text}</span>
                </span>
                <ChevronRight className="h-5 w-5 shrink-0 opacity-70" />
              </Link>
            </li>
          ))}
          <li>
            <a href={whatsappUrl('¡Hola Vale! Vengo de Instagram y quiero consultarte por mi CV.')} target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 rounded-[24px] bg-whatsapp px-5 py-4 text-white shadow-[0_18px_36px_-28px_rgba(67,32,44,0.6)] transition-transform hover:-translate-y-0.5">
              <WhatsAppIcon className="h-6 w-6 shrink-0" />
              <span className="min-w-0 flex-1">
                <span className="block font-display text-base font-bold">Escribime por WhatsApp</span>
                <span className="block text-sm text-white/85">Te digo qué pack te conviene</span>
              </span>
              <ChevronRight className="h-5 w-5 shrink-0 opacity-70" />
            </a>
          </li>
        </ul>
      </div>
    </section>
  )
}
