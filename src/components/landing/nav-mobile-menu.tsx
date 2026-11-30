'use client'

import Link from 'next/link'
import { Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { NAV } from '@/lib/landing/copy'
import { LINKS, SECTION_LINKS } from '@/lib/landing/links'
import { SignupLink } from './signup-link'

export function NavMobileMenu() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const close = () => setOpen(false)

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="landing-mobile-menu"
        aria-label={open ? 'Fechar menu' : 'Abrir menu'}
        className="flex h-11 w-11 items-center justify-center rounded-[12px] text-paper hover:bg-paper/10"
      >
        {open ? <X className="h-6 w-6" aria-hidden="true" /> : <Menu className="h-6 w-6" aria-hidden="true" />}
      </button>
      <div
        id="landing-mobile-menu"
        hidden={!open}
        className="absolute inset-x-0 top-[72px] border-b border-paper/10 bg-ink px-6 pb-6 pt-2"
      >
        <nav aria-label="Seções no celular">
          <ul className="flex flex-col">
            {SECTION_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={close}
                  className="block border-b border-paper/10 py-4 text-[16px] font-medium text-paper"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-5 flex flex-col gap-3">
          <SignupLink
            onClick={close}
            className="flex min-h-12 items-center justify-center rounded-[12px] bg-paper text-[15px] font-semibold text-brand hover:bg-canvas"
          >
            {NAV.cta}
          </SignupLink>
          <Link
            href={LINKS.login}
            onClick={close}
            className="flex min-h-12 items-center justify-center rounded-[12px] border border-ink-line text-[15px] font-semibold text-paper"
          >
            {NAV.login}
          </Link>
        </div>
      </div>
    </div>
  )
}
