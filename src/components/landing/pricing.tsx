import { Check } from 'lucide-react'
import { PRICING } from '@/lib/landing/copy'
import { LINKS } from '@/lib/landing/links'
import { PLAN_FEATURES, PLANS, formatPlanPrice, type Plan } from '@/lib/landing/plans'
import { LossCalculator } from './loss-calculator'
import { motionVars } from './motion-vars'
import { ButtonLink, Container, Eyebrow, SectionTitle } from './ui'

// Entrada: os planos claros primeiro e o destacado por último, vindo de mais baixo
const STAGGER = 90
const ENTRY_ORDER = [...PLANS.filter((plan) => !plan.featured), ...PLANS.filter((plan) => plan.featured)].map(
  (plan) => plan.id,
)
const BADGE_DELAY = (ENTRY_ORDER.length - 1) * STAGGER + 700

function PlanCard({ plan }: { plan: Plan }) {
  const dark = plan.featured
  return (
    <li
      data-stagger-item={dark ? 'up-lg' : ''}
      style={motionVars({ i: ENTRY_ORDER.indexOf(plan.id) })}
      className={`relative flex flex-col rounded-[20px] p-7 sm:p-8 ${
        dark ? 'bg-ink text-paper' : 'lp-lift border border-line bg-paper text-ink'
      }`}
    >
      {dark && (
        <span
          style={motionVars({ d: BADGE_DELAY, anim: 'lp-pop', dur: 500 })}
          className="lp-in absolute right-5 top-5 rounded-full bg-signal px-3 py-1 text-[12px] font-bold text-ink">
          {PRICING.featuredBadge}
        </span>
      )}
      <h3 className="text-[22px] font-extrabold tracking-[-0.02em]">{plan.name}</h3>
      <p className={`mt-1 text-[15px] ${dark ? 'text-ink-text' : 'text-muted-foreground'}`}>{plan.subtitle}</p>
      <p className="mt-6 flex items-baseline gap-1">
        <span className="text-[40px] font-extrabold leading-none tracking-[-0.03em]">{formatPlanPrice(plan.price)}</span>
        <span className={`text-[15px] font-medium ${dark ? 'text-ink-text' : 'text-muted-foreground'}`}>/mês</span>
      </p>
      <p className="mt-3 text-[15px] font-bold leading-snug lg:min-h-[63px]">{PRICING.taglines[plan.id]}</p>
      <p className="mt-3 text-[15px] font-semibold">{plan.usersLabel}</p>
      <p className={`mt-1 min-h-[22px] text-[14px] ${dark ? 'text-ink-muted' : 'text-muted-foreground'}`}>
        {plan.extraLabel ?? <span className="sr-only">Sem usuários adicionais</span>}
      </p>
      <ul className={`mt-6 space-y-3 border-t pt-6 ${dark ? 'border-ink-line' : 'border-line'}`}>
        {[...PLAN_FEATURES, ...plan.extras].map((feature) => (
          <li key={feature} className="flex gap-2.5 text-[15px]">
            <Check
              className={`mt-0.5 h-4 w-4 shrink-0 ${dark ? 'text-signal' : 'text-brand'}`}
              strokeWidth={3}
              aria-hidden="true"
            />
            <span>{feature}</span>
          </li>
        ))}
      </ul>
      <div className="mt-auto pt-8">
        {/* No card escuro a borda clara separa o botão primário do fundo */}
        <ButtonLink
          href={LINKS.signup}
          variant={dark ? 'primary' : 'outline-light-bg'}
          className={`w-full ${dark ? 'border border-paper/40' : ''}`}
        >
          {PRICING.cta}
        </ButtonLink>
      </div>
    </li>
  )
}

export function Pricing() {
  return (
    <section id="planos" className="scroll-mt-[72px] bg-canvas py-20 md:py-28">
      <Container>
        <div data-reveal className="mx-auto max-w-[760px] text-center">
          <Eyebrow>{PRICING.eyebrow}</Eyebrow>
          <SectionTitle>{PRICING.title}</SectionTitle>
          <p className="mt-4 text-[17px] leading-relaxed text-muted-foreground">{PRICING.anchor}</p>
          <ul className="mt-6 flex flex-wrap justify-center gap-2">
            {PRICING.badges.map((badge) => (
              <li key={badge} className="rounded-full border border-line bg-paper px-4 py-1.5 text-[13px] font-semibold">
                {badge}
              </li>
            ))}
          </ul>
        </div>
        <ul data-reveal-stagger={STAGGER} className="mt-12 grid gap-5 lg:grid-cols-3">
          {PLANS.map((plan) => (
            <PlanCard key={plan.id} plan={plan} />
          ))}
        </ul>
        <p className="mt-6 text-center text-[15px] text-muted-foreground">
          {PRICING.helpText}{' '}
          <a href={LINKS.contact} target="_blank" rel="noopener noreferrer" className="font-semibold text-ink underline underline-offset-4">
            {PRICING.helpLink}
          </a>
        </p>
        <LossCalculator />
      </Container>
    </section>
  )
}
