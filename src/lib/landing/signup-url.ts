const TRACKING_PARAM = /^(utm_.+|fbclid|gclid)$/

/** Só os parâmetros de campanha de uma query string, no formato "a=1&b=2" (vazio se não houver) */
export function trackingQuery(search: string) {
  const kept = new URLSearchParams()
  for (const [key, value] of new URLSearchParams(search)) {
    if (TRACKING_PARAM.test(key)) kept.append(key, value)
  }
  return kept.toString()
}

export function withTracking(path: string, query: string) {
  return query ? `${path}?${query}` : path
}
