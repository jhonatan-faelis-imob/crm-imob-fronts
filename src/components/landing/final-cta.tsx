import { ArrowRight } from 'lucide-react'
import { FINAL_CTA } from '@/lib/landing/copy'
import { LINKS } from '@/lib/landing/links'
import { motionVars } from './motion-vars'
import { ButtonLink, Container } from './ui'

export function FinalCta() {
  return (
    <section id="comecar" className="bg-paper pb-20 md:pb-28">
      <Container>
        <div data-reveal="scale" className="rounded-[28px] bg-ink px-6 py-16 text-center text-paper sm:px-12 md:py-20">
          <h2 className="mx-auto max-w-[820px] text-[clamp(32px,4vw,48px)] font-extrabold leading-[1.1] tracking-[-0.03em]">
            {FINAL_CTA.title} {/* Só opacity: a frase quebra linha, então não recebe transform */}
            <span style={motionVars({ d: 150, anim: 'lp-fade', dur: 700 })} className="lp-in text-signal">
              {FINAL_CTA.titleHighlight}
            </span>
          </h2>
          <p className="mx-auto mt-5 max-w-[560px] text-[17px] leading-relaxed text-ink-text">{FINAL_CTA.text}</p>
          <div className="mt-9 flex justify-center">
            <ButtonLink href={LINKS.signup} variant="paper">
              {FINAL_CTA.cta}
              <ArrowRight className="lp-arrow h-4 w-4 shrink-0" aria-hidden="true" />
            </ButtonLink>
          </div>
          <p className="mt-5 text-[14px] text-ink-muted">{FINAL_CTA.microcopy}</p>
        </div>
      </Container>
    </section>
  )
}
