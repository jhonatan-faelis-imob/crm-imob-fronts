import { PwaRedirect } from '@/components/PwaRedirect'
import { Ai } from '@/components/landing/ai'
import { Audience } from '@/components/landing/audience'
import { Faq } from '@/components/landing/faq'
import { Features } from '@/components/landing/features'
import { FinalCta } from '@/components/landing/final-cta'
import { FollowUp } from '@/components/landing/follow-up'
import { Footer } from '@/components/landing/footer'
import { Founder } from '@/components/landing/founder'
import { FunnelPreview } from '@/components/landing/funnel-preview'
import { Goals } from '@/components/landing/goals'
import { Hero } from '@/components/landing/hero'
import { Leaks } from '@/components/landing/leaks'
import { MobileCtaBar } from '@/components/landing/mobile-cta-bar'
import { Nav } from '@/components/landing/nav'
import { Pain } from '@/components/landing/pain'
import { Pricing } from '@/components/landing/pricing'
import { faqJsonLd } from '@/lib/landing/faq'

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ source?: string | string[] }>
}) {
  const { source } = await searchParams

  // Fluxo do app instalado (start_url = /?source=pwa): mantém o redirecionamento de sempre
  if (source === 'pwa') {
    return <PwaRedirect />
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd()).replace(/</g, '\\u003c') }}
      />
      <Nav />
      <main>
        <Hero />
        <Pain />
        <FunnelPreview />
        <Leaks />
        <Ai />
        <FollowUp />
        <Goals />
        <Features />
        <Audience />
        <Founder />
        <Pricing />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
      <MobileCtaBar />
    </>
  )
}
