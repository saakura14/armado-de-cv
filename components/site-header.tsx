'use client'

import { ThemeToggle } from '@/components/theme-toggle'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { UserRound } from 'lucide-react'
import { WhatsAppIcon } from '@/components/whatsapp-icon'
import { whatsappUrl } from '@/lib/catalog'
import { useSession } from '@/lib/use-session'
import { Avatar } from '@/components/avatar'
import { HomeMenu } from '@/components/home-menu'

export const SECTIONS = [
  { href: '/', label: 'Armado de CV' },
  { href: '/asesorias', label: 'Asesorías' },
  { href: '/empleos', label: 'Búsquedas' },
  { href: '/test-ats', label: 'Test ATS' },
] as const

export function isAsesorias(pathname: string) {
  return pathname.startsWith('/asesorias')
}

/** Current section, or null outside the sales pages (cuenta, admin, legales...). */
function activeSection(pathname: string) {
  if (isAsesorias(pathname)) return '/asesorias'
  if (pathname.startsWith('/empleos')) return '/empleos'
  if (pathname.startsWith('/test-ats')) return '/test-ats'
  // Revalidated (ISR) renders of the home page report "/index" instead of "/".
  return pathname === '/' || pathname === '/index' ? '/' : null
}

/** Text tabs with an underline: inline next to the logo on desktop, full-width row on phones. */
function SectionTabs({ variant }: { variant: 'desktop' | 'mobile' }) {
  const active = activeSection(usePathname())
  return (
    <nav aria-label="Secciones" className={variant === 'mobile' ? 'flex justify-between px-4' : 'flex h-full gap-6 lg:gap-8'}>
      {SECTIONS.map((section) => {
        const current = active === section.href
        return (
          <Link
            key={section.href}
            href={section.href}
            aria-current={current ? 'page' : undefined}
            className={`relative flex items-center justify-center whitespace-nowrap font-display font-semibold transition-colors ${variant === 'mobile' ? 'h-11 text-[13px]' : `h-full text-sm ${section.href === '/test-ats' ? 'max-lg:hidden' : ''}`} ${current ? 'text-ciruela' : 'text-piedra hover:text-ciruela'}`}
          >
            {section.label}
            <span aria-hidden="true" className={`absolute bottom-0 left-1/2 h-[3px] -translate-x-1/2 rounded-t-full bg-rosa transition-all ${current ? 'w-full' : 'w-0'}`} />
          </Link>
        )
      })}
    </nav>
  )
}

export function SiteHeader() {
  const pathname = usePathname()
  const asesorias = isAsesorias(pathname)
  const home = activeSection(pathname) === '/'
  const { user, isAdmin, avatarUrl } = useSession()
  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-blanco/90 pt-[env(safe-area-inset-top)] backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 md:h-[72px]">
        <Link href={asesorias ? '/asesorias' : '/'} aria-label={asesorias ? 'Armado de CV Asesorías — inicio' : 'Armado de CV — inicio'} className="shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={asesorias ? '/brand/asesorias-horizontal.svg' : '/brand/logo-horizontal.svg'} alt="" className="only-light h-11 w-auto sm:h-12" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={asesorias ? '/brand/asesorias-horizontal-blanco.svg' : '/brand/logo-horizontal-blanco.svg'} alt="" className="only-dark h-11 w-auto sm:h-12" />
        </Link>
        <div className="hidden h-full md:block"><SectionTabs variant="desktop" /></div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link href={isAdmin ? '/admin' : '/cuenta'} className="inline-flex min-h-10 items-center gap-2 rounded-full border border-line bg-white px-3 py-2 font-display text-sm font-semibold text-ciruela transition-colors hover:border-ciruela sm:px-4" aria-label={isAdmin ? 'Panel' : user ? 'Mi cuenta' : 'Ingresar'}>
            {user && avatarUrl ? <Avatar src={avatarUrl} size="h-6 w-6" className="-ml-1" /> : <UserRound className="h-4 w-4" />}<span className="hidden sm:inline">{isAdmin ? 'Panel' : user ? 'Mi cuenta' : 'Ingresar'}</span>
          </Link>
          <a href={whatsappUrl('¡Hola! Quiero hacer una consulta.')} target="_blank" rel="noreferrer" className="hidden min-h-10 items-center gap-2 rounded-full bg-whatsapp px-4 py-2 font-display text-sm font-bold text-white lg:inline-flex">
            <WhatsAppIcon className="h-4 w-4" />Escribime
          </a>
        </div>
      </div>
      {/* On the home, the row is the menu of its sections (with Asesorías at the end on phones). */}
      {home ? (
        <div className="border-t border-line/60 bg-papel/60"><HomeMenu /></div>
      ) : <div className="border-t border-line/60 md:hidden"><SectionTabs variant="mobile" /></div>}
    </header>
  )
}
