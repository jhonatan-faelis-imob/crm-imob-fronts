import { AUDIENCE } from '@/lib/landing/copy'
import { Container, Eyebrow, SectionTitle } from './ui'

export function Audience() {
  return (
    <section className="bg-canvas py-20 md:py-28">
      <Container>
        <div data-reveal className="max-w-[760px]">
          <Eyebrow>{AUDIENCE.eyebrow}</Eyebrow>
          <SectionTitle>{AUDIENCE.title}</SectionTitle>
        </div>
        <ul data-reveal-stagger="90" className="mt-12 grid gap-4 md:grid-cols-3">
          {AUDIENCE.items.map((item) => (
            <li key={item.label} data-stagger-item className="lp-lift rounded-[16px] bg-paper p-7">
              <p className="text-[13px] font-bold uppercase tracking-[0.08em] text-brand">{item.label}</p>
              <h3 className="mt-3 text-[22px] font-extrabold tracking-[-0.02em]">{item.title}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">{item.text}</p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}
