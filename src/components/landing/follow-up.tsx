import { ArrowDown, Check, MessageCircle } from 'lucide-react'
import { FOLLOW_UP } from '@/lib/landing/copy'
import { motionVars } from './motion-vars'
import { CheckItem, Container, Eyebrow, MockupFrame, SectionTitle } from './ui'

// Ilustração (não é botão real). #1E8549 em vez de #1F8A4C: o token dá 4,38:1 com branco, abaixo de 4,5:1
function WhatsappChip() {
  return (
    <span className="lp-wa inline-flex h-9 shrink-0 items-center gap-1.5 rounded-[10px] bg-[#1E8549] px-3 text-[13px] font-bold text-paper">
      <MessageCircle className="h-4 w-4" aria-hidden="true" />
      WhatsApp
    </span>
  )
}

// Cena única ao entrar na tela: check e risco, seta, próxima tarefa e a seguinte (tempos em motion.css e aqui)
function TasksMockup() {
  return (
    <MockupFrame reveal="scene">
      <figure>
        <figcaption className="sr-only">Exemplo da lista de tarefas de hoje com follow-up encadeado.</figcaption>
        <div className="flex items-center justify-between gap-3">
          <p className="text-[16px] font-bold">Tarefas de hoje</p>
          <span className="rounded-full bg-signal px-2.5 py-1 text-[12px] font-bold text-ink">6 pendentes</span>
        </div>

        <div className="mt-5 flex items-center gap-3 rounded-[14px] border border-line p-4">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ink">
            <Check
              className="lp-draw h-3.5 w-3.5 text-paper"
              style={motionVars({ draw: 200 })}
              strokeWidth={3}
              aria-hidden="true"
            />
          </span>
          <div className="min-w-0">
            <p className="text-[14px] font-medium text-muted-foreground">
              <span className="lp-strike">Ligar para Pedro Alves</span>
            </p>
            <p className="text-[13px] text-muted-foreground">Concluída · 09h40</p>
          </div>
        </div>

        <p className="flex items-center gap-1.5 py-3 pl-4 text-[13px] font-semibold text-brand">
          <ArrowDown className="lp-nudge h-4 w-4" aria-hidden="true" />
          Próxima tarefa criada automaticamente
        </p>

        <div
          style={motionVars({ d: 1400, anim: 'lp-down' })}
          className="lp-in lp-border-reveal flex flex-wrap items-center justify-between gap-3 rounded-[14px] border-2 border-signal p-4"
        >
          <div className="min-w-0">
            <p className="text-[14px] font-semibold">Enviar proposta para Pedro Alves</p>
            <p className="text-[13px] text-muted-foreground">Hoje · 16h</p>
          </div>
          <WhatsappChip />
        </div>

        <div
          style={motionVars({ d: 1900 })}
          className="lp-in mt-3 flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-line p-4"
        >
          <div className="min-w-0">
            <p className="text-[14px] font-semibold">Confirmar visita de Ana Ribeiro</p>
            <p className="text-[13px] text-muted-foreground">Amanhã · 10h</p>
          </div>
          <WhatsappChip />
        </div>
      </figure>
    </MockupFrame>
  )
}

export function FollowUp() {
  return (
    <section id="followup" className="scroll-mt-[72px] bg-paper py-20 md:py-28">
      <Container className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <div data-reveal className="lg:order-2">
          <Eyebrow>{FOLLOW_UP.eyebrow}</Eyebrow>
          <SectionTitle>{FOLLOW_UP.title}</SectionTitle>
          <p className="mt-6 text-[17px] leading-relaxed text-muted-foreground">{FOLLOW_UP.text}</p>
          <ul data-reveal-stagger="80" data-reveal-delay="150" className="mt-8 space-y-4">
            {FOLLOW_UP.items.map((item) => (
              <CheckItem key={item.title} title={item.title}>
                {item.text}
              </CheckItem>
            ))}
          </ul>
          <p className="mt-8 text-[22px] font-extrabold leading-snug tracking-[-0.02em]">
            {FOLLOW_UP.closing} <span className="text-muted-foreground">{FOLLOW_UP.closingMuted}</span>
          </p>
        </div>
        <div className="lg:order-1">
          <TasksMockup />
        </div>
      </Container>
    </section>
  )
}
