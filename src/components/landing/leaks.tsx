import { Check } from 'lucide-react'
import { LEAKS } from '@/lib/landing/copy'
import { Container, Eyebrow, SectionTitle } from './ui'

export function Leaks() {
  return (
    <section id="produto" className="scroll-mt-[72px] bg-paper py-20 md:py-28">
      <Container>
        <div data-reveal className="max-w-[760px]">
          <Eyebrow>{LEAKS.eyebrow}</Eyebrow>
          <SectionTitle>{LEAKS.title}</SectionTitle>
        </div>
        <div
          aria-hidden="true"
          className="mt-12 hidden grid-cols-2 text-[13px] font-bold uppercase tracking-[0.08em] text-muted-foreground md:grid"
        >
          <p className="px-6">{LEAKS.leakHeader}</p>
          <p className="px-6">{LEAKS.fixHeader}</p>
        </div>
        <ol data-reveal-stagger="80" className="mt-10 space-y-4 md:mt-4">
          {LEAKS.rows.map((row, index) => (
            <li key={row.leak} data-stagger-item className="grid overflow-hidden rounded-[16px] border border-line md:grid-cols-2">
              <div className="flex items-start gap-4 bg-canvas p-6">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-signal text-[15px] font-extrabold text-ink">
                  {index + 1}
                </span>
                <h3 className="pt-1 text-[17px] font-extrabold leading-snug">
                  <span className="sr-only">{LEAKS.leakHeader}: </span>
                  {row.leak}
                </h3>
              </div>
              <div className="flex items-start gap-4 bg-paper p-6">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-brand">
                  <Check className="h-4 w-4 text-paper" strokeWidth={3} aria-hidden="true" />
                </span>
                <p className="pt-1 text-[15px] leading-relaxed text-muted-foreground">
                  <span className="sr-only">{LEAKS.fixHeader}: </span>
                  {row.fix}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  )
}
