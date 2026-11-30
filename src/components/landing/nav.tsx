import Link from 'next/link'
import { NAV } from '@/lib/landing/copy'
import { LINKS, SECTION_LINKS } from '@/lib/landing/links'
import { Logo } from './logo'
import { NavMobileMenu } from './nav-mobile-menu'
import { ButtonLink, Container } from './ui'

// O fundo ink fica em .lp-nav::before (motion.css), para a troca por blur animar só opacity
export function Nav() {
  return (
    <header className="lp-nav sticky top-0 z-50 border-b border-ink-line">
      {/* Marca d'água: atrás do conteúdo, cortada pela borda. A máscara pinta o SVG com a cor do texto */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-[1] overflow-hidden text-paper">
        <span className="lp-watermark absolute -right-14 -top-5 h-[220px] w-[220px] bg-current opacity-[0.06] md:-right-24 md:-top-10 md:h-[420px] md:w-[420px]" />
      </div>
      <Container className="flex h-[72px] items-center justify-between gap-6">
        <Logo />
        <nav aria-label="Seções" className="hidden md:block">
          <ul className="flex items-center gap-7">
            {SECTION_LINKS.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="lp-navlink text-[15px] font-medium text-ink-text transition-colors hover:text-paper">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="hidden items-center gap-5 md:flex">
          <Link href={LINKS.login} className="text-[15px] font-semibold text-paper hover:text-signal">
            {NAV.login}
          </Link>
          <ButtonLink href={LINKS.signup} variant="paper" className="min-h-11 px-5">
            {NAV.cta}
          </ButtonLink>
        </div>
        <NavMobileMenu />
      </Container>
    </header>
  )
}
