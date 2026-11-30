import { AI } from '@/lib/landing/copy'
import { CountUp } from './count-up'
import { motionVars } from './motion-vars'
import { CheckItem, Container, Eyebrow, MockupFrame, SectionTitle } from './ui'

const REASONS = [
  'Respondeu as últimas 3 mensagens no mesmo dia',
  'Pediu simulação de financiamento',
  'Visitou o decorado há 2 dias',
]

const TIMELINE = [
  { title: 'Follow-up: enviar tabela atualizada', when: 'Hoje, 14h', current: true },
  { title: 'Visita ao decorado', when: '06/11', current: false },
  { title: 'Lead recebido · Instagram', when: '01/11', current: false },
]

function LeadScoreMockup() {
  return (
    <MockupFrame reveal="right">
      <figure>
        <figcaption className="sr-only">Exemplo de lead com score de IA 87 e os motivos da nota.</figcaption>
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-signal text-[15px] font-bold text-ink">
            JP
          </span>
          <div className="min-w-0">
            <p className="text-[16px] font-bold">Juliana Prado</p>
            <p className="text-[13px] text-muted-foreground">Lançamento · 3 dorm. · até R$ 650 mil</p>
          </div>
        </div>

        <div className="mt-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-[56px] font-extrabold leading-none tracking-[-0.03em] text-ink">
              <CountUp value={87} delay={300} duration={900} />
            </p>
            <p className="mt-1 text-[14px] font-semibold text-brand">Lead quente</p>
          </div>
          <p className="text-[13px] text-muted-foreground">Score de IA · 0 a 100</p>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-line" aria-hidden="true">
          {/* scaleX em vez de width: a barra cresce sincronizada com a contagem */}
          <div
            className="lp-in h-full w-full origin-left scale-x-[0.87] rounded-full bg-signal"
            style={motionVars({ d: 300, anim: 'lp-bar', dur: 900 })}
          />
        </div>

        <div className="mt-6 rounded-[16px] bg-canvas p-4">
          <p className="text-[14px] font-bold">Por que 87?</p>
          <ul className="mt-2 space-y-1.5">
            {REASONS.map((reason, index) => (
              <li
                key={reason}
                className="lp-in flex gap-2 text-[14px] text-muted-foreground"
                style={motionVars({ d: 500 + index * 80 })}
              >
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" aria-hidden="true" />
                {reason}
              </li>
            ))}
          </ul>
        </div>

        <p className="mt-6 text-[14px] font-bold">Linha do tempo</p>
        <ol className="mt-3 space-y-3">
          {TIMELINE.map((item, index) => (
            <li key={item.title} className="flex items-start gap-3">
              {/* Os pontos acendem de baixo para cima */}
              <span
                style={motionVars({ d: 800 + (TIMELINE.length - 1 - index) * 160, anim: 'lp-dot', dur: 500 })}
                className={`lp-in mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${item.current ? 'bg-signal' : 'bg-line-strong'}`}
                aria-hidden="true"
              />
              <div className="flex min-w-0 flex-1 flex-wrap justify-between gap-x-3">
                <span className="text-[14px] font-medium text-ink">{item.title}</span>
                <span className="text-[13px] text-muted-foreground">{item.when}</span>
              </div>
            </li>
          ))}
        </ol>
      </figure>
    </MockupFrame>
  )
}

export function Ai() {
  return (
    <section id="ia" className="scroll-mt-[72px] bg-canvas py-20 md:py-28">
      <Container className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <div data-reveal>
          <Eyebrow>{AI.eyebrow}</Eyebrow>
          <SectionTitle>{AI.title}</SectionTitle>
          <p className="mt-6 text-[17px] leading-relaxed text-muted-foreground">{AI.text}</p>
          <ul data-reveal-stagger="80" data-reveal-delay="150" className="mt-8 space-y-4">
            {AI.items.map((item) => (
              <CheckItem key={item.title} title={item.title}>
                {item.text}
              </CheckItem>
            ))}
          </ul>
          <p className="mt-8 rounded-[16px] border border-line bg-paper p-5 text-[16px] leading-relaxed">
            <strong className="block font-bold">{AI.cardStrong}</strong>
            <span className="mt-1 block text-muted-foreground">{AI.cardMuted}</span>
          </p>
        </div>
        <LeadScoreMockup />
      </Container>
    </section>
  )
}
