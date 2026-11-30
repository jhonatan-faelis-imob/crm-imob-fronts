'use client'

import { useEffect, useState } from 'react'
import { MOBILE_BAR } from '@/lib/landing/copy'
import { LINKS } from '@/lib/landing/links'
import { ButtonLink } from './ui'

// Aparece depois do hero e some enquanto planos ou a chamada final estão na tela
export function MobileCtaBar() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const hero = document.querySelector('[data-landing] [data-hero]')
    if (!hero || !('IntersectionObserver' in window)) return
    const others = ['planos', 'comecar'].map((id) => document.getElementById(id))
    const targets = [hero, ...others].filter((el): el is Element => el !== null)

    const onScreen = new Set<Element>()
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) onScreen.add(entry.target)
          else onScreen.delete(entry.target)
        }
        setVisible(onScreen.size === 0)
      },
      // O que está atrás do menu fixo (72px) não conta como visível
      { rootMargin: '-73px 0px 0px 0px' },
    )
    targets.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  return (
    <div
      inert={!visible}
      data-mobile-cta
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-ink-line bg-ink px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 text-paper motion-safe:transition-transform motion-safe:duration-200 md:hidden ${
        visible ? 'translate-y-0' : 'translate-y-full'
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-[14px] font-semibold">{MOBILE_BAR.text}</p>
        <ButtonLink href={LINKS.signup} variant="paper" className="min-h-11 shrink-0 px-4">
          {MOBILE_BAR.cta}
        </ButtonLink>
      </div>
    </div>
  )
}
