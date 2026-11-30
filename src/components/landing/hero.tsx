import { ArrowRight } from 'lucide-react'
import { HERO } from '@/lib/landing/copy'
import { LINKS } from '@/lib/landing/links'
import { motionVars } from './motion-vars'
import { ButtonLink, Container } from './ui'

export function Hero() {
  return (
    <section data-hero className="relative isolate overflow-hidden bg-ink pb-20 pt-16 text-paper md:pb-28 md:pt-24">
      {/* Marca d'água: elemento de marca atrás do conteúdo, cortado pela borda direita */}
      {/* eslint-disable-next-line @next/next/no-img-element -- SVG estático de public/ */}
      <img
        src="/logo-simbolo.svg"
        alt=""
        aria-hidden="true"
        width={520}
        height={520}
        className="pointer-events-none absolute -bottom-10 -right-20 -z-10 h-[260px] w-[260px] max-w-none opacity-[0.07] md:bottom-auto md:-right-72 md:top-1/2 md:h-[520px] md:w-[520px] md:-translate-y-1/2 md:opacity-10 lg:-right-52 lg:opacity-[0.15]"
      />
      <Container className="text-center">
        <p
          data-hero-seq
          style={motionVars({ d: 0 })}
          className="inline-flex items-center gap-2 rounded-full border border-paper/15 px-4 py-1.5 text-[13px] font-medium text-ink-text sm:text-[14px]">
          <span className="lp-pulse h-2 w-2 shrink-0 rounded-full bg-signal" aria-hidden="true" />
          {HERO.badge}
        </p>
        <h1
          data-hero-seq
          style={motionVars({ d: 80 })}
          className="mx-auto mt-6 max-w-[980px] text-balance text-[clamp(36px,5.4vw,68px)] font-extrabold leading-[1.06] tracking-[-0.03em]">
          <span className="block">{HERO.title}</span>{' '}
          <span data-hero-seq="word" style={motionVars({ d: 560 })} className="block text-signal">
            {HERO.titleHighlight}
          </span>
        </h1>
        {/* Elemento de LCP no celular: sobe sem fade, para a animação não atrasar o LCP */}
        <p
          data-hero-seq="move"
          style={motionVars({ d: 160 })}
          className="mx-auto mt-6 max-w-[720px] text-[17px] leading-relaxed text-ink-text sm:text-[19px]">
          {HERO.subtitle}
        </p>
        <div data-hero-seq style={motionVars({ d: 240 })} className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
          <ButtonLink href={LINKS.signup} variant="paper">
            {HERO.primaryCta}
            <ArrowRight className="lp-arrow h-4 w-4 shrink-0" aria-hidden="true" />
          </ButtonLink>
          <ButtonLink href="#funil" variant="outline-dark-bg">
            {HERO.secondaryCta}
          </ButtonLink>
        </div>
        <p data-hero-seq style={motionVars({ d: 320 })} className="mt-5 text-[14px] text-ink-muted">
          {HERO.microcopy}
        </p>
        <p
          data-hero-seq
          style={motionVars({ d: 400 })}
          className="mx-auto mt-10 flex max-w-[640px] items-center gap-4 text-[14px] font-semibold text-ink-text">
          <span className="h-px min-w-6 flex-1 bg-ink-line" aria-hidden="true" />
          <span className="max-w-[80%]">{HERO.authority}</span>
          <span className="h-px min-w-6 flex-1 bg-ink-line" aria-hidden="true" />
        </p>
      </Container>
    </section>
  )
}
