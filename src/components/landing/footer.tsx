import { COMPANY } from '@/lib/landing/company'
import { FOOTER } from '@/lib/landing/copy'
import { LINKS } from '@/lib/landing/links'
import { Logo } from './logo'
import { Container } from './ui'

const COLUMNS: { title: string; links: { label: string; href: string }[] }[] = [
  {
    title: 'Produto',
    links: [
      { label: 'Funcionalidades', href: '#produto' },
      { label: 'IA', href: '#ia' },
      { label: 'Metas', href: '#metas' },
      { label: 'Planos e preços', href: '#planos' },
    ],
  },
  {
    title: 'Empresa',
    links: [
      { label: 'Sobre', href: LINKS.about },
      { label: 'Contato', href: LINKS.contact },
      { label: 'Dúvidas', href: '#faq' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Termos de uso', href: LINKS.terms },
      { label: 'Privacidade', href: LINKS.privacy },
    ],
  },
]

export function Footer() {
  return (
    <footer className="bg-canvas pb-[calc(7rem+env(safe-area-inset-bottom))] pt-16 md:pb-10">
      <Container>
        <div className="grid gap-10 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div className="max-w-[320px]">
            <Logo tone="dark" />
            <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
              {FOOTER.tagline}
            </p>
          </div>
          {COLUMNS.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <p className="text-[14px] font-bold text-ink">{column.title}</p>
              <ul className="mt-4 space-y-3">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      {...(link.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                      className="text-[15px] text-muted-foreground underline-offset-4 transition-colors hover:text-brand hover:underline"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-14 border-t border-line pt-6">
          <p className="text-[14px] leading-relaxed text-muted-foreground">
            {FOOTER.copyright} · {COMPANY.legalName} · CNPJ {COMPANY.cnpj}
            {COMPANY.city && ` · ${COMPANY.city}`}
          </p>
        </div>
      </Container>
    </footer>
  )
}
