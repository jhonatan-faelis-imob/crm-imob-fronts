import Image from 'next/image'
import { FOUNDER, TESTIMONIALS, type Testimonial } from '@/lib/landing/copy'
import { Container, Eyebrow, SectionTitle } from './ui'

type AvatarProps = { photo?: string | null; initials: string; name: string; className: string }

function Avatar({ photo, initials, name, className }: AvatarProps) {
  if (photo) {
    return <Image src={photo} alt={name} width={48} height={48} className="h-12 w-12 shrink-0 rounded-full object-cover" />
  }
  return (
    <span
      aria-hidden="true"
      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-[15px] font-bold ${className}`}
    >
      {initials}
    </span>
  )
}

function TestimonialCard({ item }: { item: Testimonial }) {
  const initials = item.nome
    .split(' ')
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join('')
  return (
    <figure data-stagger-item className="flex flex-col justify-between gap-6 rounded-[20px] border border-line p-7">
      <blockquote className="text-[17px] leading-relaxed">{item.texto}</blockquote>
      <figcaption className="flex items-center gap-3">
        <Avatar photo={item.foto} initials={initials} name={item.nome} className="bg-line text-brand" />
        <span>
          <span className="block text-[15px] font-bold">{item.nome}</span>
          <span className="block text-[13px] text-muted-foreground">
            {item.imobiliaria} · {item.cidade}
          </span>
        </span>
      </figcaption>
    </figure>
  )
}

export function Founder() {
  const testimonials = TESTIMONIALS.filter((item) => item.ativo).slice(0, 2)
  return (
    <section id="prova" className="scroll-mt-[72px] bg-paper py-20 md:py-28">
      <Container>
        <div data-reveal className="mx-auto max-w-[760px] text-center">
          <Eyebrow>{FOUNDER.eyebrow}</Eyebrow>
          <SectionTitle>{FOUNDER.title}</SectionTitle>
        </div>
        <div
          data-reveal-stagger="90"
          className={`mt-12 grid gap-4 ${testimonials.length > 0 ? 'md:grid-cols-3' : 'mx-auto max-w-[720px]'}`}
        >
          <figure data-stagger-item className="flex flex-col justify-between gap-8 rounded-[20px] bg-ink p-7 text-paper sm:p-8">
            <blockquote className="text-[20px] font-semibold leading-relaxed">{FOUNDER.quote}</blockquote>
            <figcaption className="flex items-center gap-3">
              <Avatar photo={FOUNDER.photo} initials={FOUNDER.initials} name={FOUNDER.name} className="bg-paper text-brand" />
              <span>
                <span className="block text-[15px] font-bold">{FOUNDER.name}</span>
                <span className="block text-[13px] text-ink-muted">{FOUNDER.role}</span>
              </span>
            </figcaption>
          </figure>
          {testimonials.map((item) => (
            <TestimonialCard key={item.nome} item={item} />
          ))}
        </div>
      </Container>
    </section>
  )
}
