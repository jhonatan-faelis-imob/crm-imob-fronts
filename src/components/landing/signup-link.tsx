'use client'

import Link from 'next/link'
import { useSyncExternalStore, type ComponentProps } from 'react'
import { LINKS } from '@/lib/landing/links'
import { trackingQuery, withTracking } from '@/lib/landing/signup-url'

const STORAGE_KEY = 'lp:tracking'

// Parâmetros da URL atual; guardados na sessão para sobreviverem a uma ida aos termos e volta
function readTracking() {
  const current = trackingQuery(window.location.search)
  try {
    if (current) sessionStorage.setItem(STORAGE_KEY, current)
    return current || (sessionStorage.getItem(STORAGE_KEY) ?? '')
  } catch {
    return current
  }
}

const subscribe = () => () => {}

/** Link para /cadastro preservando utm_*, fbclid e gclid da visita */
export function SignupLink(props: Omit<ComponentProps<typeof Link>, 'href'>) {
  const query = useSyncExternalStore(subscribe, readTracking, () => '')
  return <Link {...props} href={withTracking(LINKS.signup, query)} />
}
