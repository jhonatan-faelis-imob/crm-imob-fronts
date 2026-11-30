import { ArrowRight, X } from 'lucide-react'
import { Fragment } from 'react'
import { PAIN } from '@/lib/landing/copy'
import { ButtonLink, Container, Eyebrow, SectionTitle } from './ui'

export function Pain() {
  return (
    <section id="dor" className="scroll-mt-[72px] bg-paper py-20 md:py-28">
      <Container className="space-y-16 md:space-y-20">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div data-reveal>
            <Eyebrow>{PAIN.eyebrow}</Eyebrow>
            <SectionTitle>{PAIN.title}</SectionTitle>
            <p className="mt-6 text-[17px] leading-relaxed text-muted-foreground">{PAIN.text}</p>
          </div>
          <div data-reveal="right" className="rounded-[24px] bg-ink p-6 text-paper sm:p-8">
            <p className="text-[14px] font-semibold text-ink-muted">{PAIN.mathLabel}</p>
            <div className="mt-5 flex items-start justify-between gap-2">
              {PAIN.factors.map((factor, index) => (
                <Fragment key={factor.caption}>
                  {index > 0 && <span className="text-[18px] font-semibold text-ink-muted sm:text-[24px]">×</span>}
                  <p className="min-w-0 text-center">
                    <span className="block text-[17px] font-extrabold tracking-[-0.02em] sm:text-[24px]">
                      {factor.value}
                    </span>
                    <span className="mt-1 block text-[12px] text-ink-muted sm:text-[13px]">{factor.caption}</span>
                  </p>
                </Fragment>
              ))}
            </div>
            <div className="mt-6 border-t border-ink-line pt-6">
              <p className="text-[clamp(32px,5vw,48px)] font-extrabold leading-tight tracking-[-0.03em] text-signal">
                {PAIN.resultMonth}
              </p>
              <p className="mt-1 text-[20px] font-bold">{PAIN.resultYear}</p>
              <p className="mt-6 text-[16px] leading-relaxed text-ink-text">
                {PAIN.closing} <strong className="font-bold text-paper">{PAIN.closingStrong}</strong>
              </p>
            </div>
          </div>
        </div>

        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <h3 data-reveal className="text-[22px] font-extrabold leading-snug tracking-[-0.02em]">
              {PAIN.listTitle}
            </h3>
            <ul data-reveal-stagger="80" className="mt-6 space-y-3">
              {PAIN.mistakes.map((mistake) => (
                <li key={mistake} data-stagger-item className="flex items-center gap-3 rounded-[16px] border border-line p-4">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-signal">
                    <X className="h-3.5 w-3.5 text-ink" strokeWidth={3} aria-hidden="true" />
                  </span>
                  <span className="text-[15px] font-medium">{mistake}</span>
                </li>
              ))}
            </ul>
          </div>
          <div data-reveal>
            <p className="text-[clamp(24px,3vw,34px)] font-extrabold leading-[1.2] tracking-[-0.02em]">
              {PAIN.statement}
            </p>
            <ButtonLink href="#calculadora" className="mt-8 w-full sm:w-auto">
              {PAIN.cta}
              <ArrowRight className="lp-arrow h-4 w-4 shrink-0" aria-hidden="true" />
            </ButtonLink>
          </div>
        </div>
      </Container>
    </section>
  )
}
