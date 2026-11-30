import {
  Building2,
  CalendarDays,
  ChartColumn,
  History,
  Kanban,
  ShieldCheck,
  Smartphone,
  Target,
  type LucideIcon,
} from 'lucide-react'
import { FEATURES } from '@/lib/landing/copy'
import { Container, Eyebrow, SectionTitle } from './ui'

// Na mesma ordem de FEATURES.items em copy.ts
const ICONS: LucideIcon[] = [Kanban, CalendarDays, Building2, History, Target, ChartColumn, ShieldCheck, Smartphone]

export function Features() {
  return (
    <section className="bg-paper py-20 md:py-28">
      <Container>
        <div data-reveal className="max-w-[760px]">
          <Eyebrow>{FEATURES.eyebrow}</Eyebrow>
          <SectionTitle>{FEATURES.title}</SectionTitle>
        </div>
        <ul data-reveal-stagger="70" className="mt-12 grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr))]">
          {FEATURES.items.map(({ title, text }, index) => {
            const Icon = ICONS[index]
            return (
              <li key={title} data-stagger-item className="lp-lift lp-lift-border rounded-[16px] border border-line p-6">
                <Icon className="h-6 w-6 text-brand" aria-hidden="true" />
                <h3 className="mt-4 text-[17px] font-bold">{title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{text}</p>
              </li>
            )
          })}
        </ul>
      </Container>
    </section>
  )
}
