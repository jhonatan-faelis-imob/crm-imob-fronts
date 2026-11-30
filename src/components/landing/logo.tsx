import Link from 'next/link'

export function Logo({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  const src = tone === 'light' ? '/logo-completa-branca.svg' : '/logo-completa.svg'
  return (
    <Link href="/" className="inline-flex items-center" aria-label="Smart CRM, página inicial">
      {/* eslint-disable-next-line @next/next/no-img-element -- SVG estático de public/ */}
      <img src={src} alt="Smart CRM" width={126} height={32} className="h-8 w-auto" />
    </Link>
  )
}
