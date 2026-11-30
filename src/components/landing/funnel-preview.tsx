import { FUNNEL } from '@/lib/landing/copy'
import { KanbanMockup } from './kanban-mockup'
import { Container, Eyebrow, SectionTitle } from './ui'

export function FunnelPreview() {
  return (
    <section id="funil" className="scroll-mt-[72px] bg-ink py-20 text-paper md:py-28">
      <Container className="text-center">
        <div data-reveal className="mx-auto max-w-[860px]">
          <Eyebrow onDark>{FUNNEL.eyebrow}</Eyebrow>
          <SectionTitle>{FUNNEL.title}</SectionTitle>
          <p className="mx-auto mt-6 max-w-[720px] text-[17px] leading-relaxed text-ink-text">{FUNNEL.text}</p>
        </div>
        {/* 'scene': as animações internas do mockup ficam pausadas até ele aparecer (motion.css) */}
        <div data-reveal="scene" className="mx-auto mt-14 max-w-[1100px] md:mt-16">
          <KanbanMockup />
        </div>
      </Container>
    </section>
  )
}
