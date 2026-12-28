import type { Metadata, Viewport } from 'next'
import { Plus_Jakarta_Sans } from 'next/font/google'
import { Toaster } from '@/components/ui/toast'
import { Providers } from '@/components/providers'
import { RegisterServiceWorker } from '@/components/RegisterServiceWorker'
import { SwCacheReset } from '@/components/SwCacheReset'
import './globals.css'

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-jakarta',
})

export const viewport: Viewport = {
  themeColor: '#060B23',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
}

export const metadata: Metadata = {
  title: 'Smart CRM',
  description: 'CRM para imobiliárias',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Smart CRM',
  },
  formatDetection: {
    telephone: false,
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    // A LP põe .motion-ready no <html> por script antes da hidratação (motion.css): a diferença é proposital
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="Smart CRM" />
      </head>
      <body className={jakarta.variable} suppressHydrationWarning>
        <RegisterServiceWorker />
        <SwCacheReset />
        <Providers>
          <Toaster>{children}</Toaster>
        </Providers>
      </body>
    </html>
  )
}