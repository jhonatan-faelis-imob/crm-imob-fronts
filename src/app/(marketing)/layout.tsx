import type { Metadata, Viewport } from 'next'
import { Plus_Jakarta_Sans } from 'next/font/google'
import { NavScrollState } from '@/components/landing/nav-scroll-state'
import { RevealObserver } from '@/components/landing/reveal-observer'
import '@/components/landing/motion.css'
import { SEO } from '@/lib/landing/copy'

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
})

const { title, description } = SEO

export const metadata: Metadata = {
  title,
  description,
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    siteName: 'Smart CRM',
    title,
    description,
  },
  twitter: {
    card: 'summary',
    title,
    description,
  },
}

// A LP permite zoom (o viewport do app trava a escala)
export const viewport: Viewport = {
  themeColor: '#060B23',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  // Necessário para env(safe-area-inset-bottom) na barra fixa do celular
  viewportFit: 'cover',
}

// Liga as animações antes do primeiro paint (sem JS a classe nunca entra e nada fica escondido)
const MOTION_READY_SCRIPT = "document.documentElement.classList.add('motion-ready')"
const NOSCRIPT_STYLE =
  '<style>[data-landing] [data-reveal],[data-landing] [data-stagger-item],[data-landing] .lp-in{opacity:1!important;transform:none!important;animation:none!important}</style>'

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div data-landing className={`${jakarta.className} min-h-screen bg-paper text-ink antialiased`}>
      <script dangerouslySetInnerHTML={{ __html: MOTION_READY_SCRIPT }} />
      <noscript dangerouslySetInnerHTML={{ __html: NOSCRIPT_STYLE }} />
      <NavScrollState />
      <RevealObserver />
      {children}
    </div>
  )
}
