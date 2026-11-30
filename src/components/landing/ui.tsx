import Link from 'next/link'
import { Check } from 'lucide-react'
import type { ReactNode } from 'react'
import { LINKS } from '@/lib/landing/links'
import { CountUp } from './count-up'
import { SignupLink } from './signup-link'

export function Container({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[1200px] px-6 ${className}`}>{children}</div>
}

/** onDark: em rosa sobre fundo escuro. Em fundo claro o rosa nunca é texto pequeno. */
export function Eyebrow({ children, onDark = false }: { children: ReactNode; onDark?: boolean }) {
  return (
    <p className={`text-[14px] font-bold uppercase tracking-[0.08em] ${onDark ? 'text-signal' : 'text-brand'}`}>
      {children}
    </p>
  )
}

export function SectionTitle({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <h2
      className={`mt-3 text-[clamp(32px,4vw,48px)] font-extrabold leading-[1.1] tracking-[-0.03em] ${className}`}
    >
      {children}
    </h2>
  )
}

type ButtonVariant = 'primary' | 'paper' | 'outline-dark-bg' | 'outline-light-bg'

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'lp-btn-primary bg-brand text-paper hover:bg-ink',
  paper: 'lp-btn-primary bg-paper text-brand hover:bg-canvas',
  'outline-dark-bg': 'border border-ink-line text-paper hover:bg-paper/10',
  'outline-light-bg': 'border border-ink text-ink hover:bg-ink hover:text-paper',
}

export function ButtonLink({
  href,
  children,
  variant = 'primary',
  className = '',
}: {
  href: string
  children: ReactNode
  variant?: ButtonVariant
  className?: string
}) {
  const classes = `lp-btn inline-flex min-h-12 items-center justify-center gap-2 rounded-[12px] px-6 py-2 text-center text-[15px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal ${VARIANTS[variant]} ${className}`
  if (href === LINKS.signup) {
    return <SignupLink className={classes}>{children}</SignupLink>
  }
  if (href.startsWith('http')) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={classes}>
        {children}
      </a>
    )
  }
  if (href.startsWith('#')) {
    return (
      <a href={href} className={classes}>
        {children}
      </a>
    )
  }
  return (
    <Link href={href} className={classes}>
      {children}
    </Link>
  )
}

export function CheckItem({ title, children }: { title: string; children: ReactNode }) {
  return (
    <li className="flex gap-3" data-stagger-item>
      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand">
        <Check className="lp-draw h-3.5 w-3.5 text-paper" strokeWidth={3} aria-hidden="true" />
      </span>
      <p className="text-[16px] leading-relaxed text-muted-foreground">
        <strong className="font-semibold text-ink">{title}</strong> {children}
      </p>
    </li>
  )
}

// delay: em ms, para a contagem esperar a entrada do card
export function ScoreBadge({ score, delay }: { score: number; delay?: number }) {
  const hot = score >= 70
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[11px] font-bold ${
        hot ? 'bg-signal text-ink' : 'bg-line text-muted-foreground'
      }`}
    >
      IA{' '}<CountUp value={score} delay={delay} duration={700} />
    </span>
  )
}

export function MockupFrame({
  children,
  className = '',
  reveal = '',
}: {
  children: ReactNode
  className?: string
  /** Valor de data-reveal (motion.css): '' sobe, 'right' vem da direita, 'scene' só dispara a cena */
  reveal?: '' | 'right' | 'scene'
}) {
  return (
    <div
      data-reveal={reveal}
      className={`rounded-[20px] border border-line bg-paper p-5 shadow-[0_24px_60px_-24px_rgba(6,11,35,0.25)] sm:p-6 ${className}`}
    >
      {children}
    </div>
  )
}
