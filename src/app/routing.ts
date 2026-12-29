import { isCategorySlug } from '../features/discovery/categories.ts'
import type { CategorySlug, SearchValues } from '../types/marketplace.ts'

export type AppRoute =
  | { type: 'home' }
  | { type: 'category'; category: CategorySlug; values: SearchValues }
  | { type: 'search'; category: CategorySlug | 'all'; values: SearchValues }
  | { type: 'saved' }
  | { type: 'bookings' }
  | { type: 'listing'; listingId: string; returnTo: string }
  | { type: 'booking'; listingId: string; returnTo: string; draftId?: string }
  | { type: 'checkout'; draftId: string; returnTo: string }
  | { type: 'gateway'; draftId: string; returnTo: string }
  | { type: 'confirmation'; bookingId: string }
  | { type: 'not-found' }

export function readRoute(): AppRoute {
  const hash = window.location.hash.slice(1) || '/'
  const separator = hash.indexOf('?')
  const pathname = separator === -1 ? hash : hash.slice(0, separator)
  const query = separator === -1 ? '' : hash.slice(separator + 1)
  const segments = pathname.split('/').filter(Boolean)
  const params = new URLSearchParams(query)

  if (segments.length === 0) {
    return { type: 'home' }
  }

  if (segments[0] === 'category' && segments.length === 2 && isCategorySlug(segments[1])) {
    const values: SearchValues = {}
    params.forEach((value, name) => {
      values[name] = value
    })
    return { type: 'category', category: segments[1], values }
  }

  if (
    segments[0] === 'search'
    && segments.length === 2
    && (segments[1] === 'all' || isCategorySlug(segments[1]))
  ) {
    const values: SearchValues = {}
    params.forEach((value, name) => {
      values[name] = value
    })
    return {
      type: 'search',
      category: segments[1],
      values,
    }
  }

  if (segments[0] === 'listing' && segments.length === 2) {
    return {
      type: 'listing',
      listingId: segments[1],
      returnTo: params.get('from') ?? '/',
    }
  }

  if (segments[0] === 'booking' && segments.length === 2) {
    return {
      type: 'booking',
      listingId: segments[1],
      returnTo: params.get('from') ?? '/',
      draftId: params.get('draft') ?? undefined,
    }
  }

  if (segments[0] === 'checkout' && segments.length === 2) {
    return { type: 'checkout', draftId: segments[1], returnTo: params.get('from') ?? '/' }
  }

  if (segments[0] === 'gateway' && segments.length === 2) {
    return { type: 'gateway', draftId: segments[1], returnTo: params.get('from') ?? '/' }
  }

  if (segments[0] === 'confirmation' && segments.length === 2) {
    return { type: 'confirmation', bookingId: segments[1] }
  }

  if (segments.length === 1 && segments[0] === 'saved') {
    return { type: 'saved' }
  }

  if (segments.length === 1 && segments[0] === 'bookings') {
    return { type: 'bookings' }
  }

  return { type: 'not-found' }
}

export function categoryPath(category: CategorySlug, values?: SearchValues): string {
  const params = new URLSearchParams()
  if (values) {
    for (const [name, value] of Object.entries(values)) {
      if (value) {
        params.set(name, value)
      }
    }
  }
  const query = params.toString()
  return `#/category/${category}${query ? `?${query}` : ''}`
}

export function listingPath(listingId: string, returnTo: string): string {
  const params = new URLSearchParams({ from: returnTo })
  return `#/listing/${listingId}?${params.toString()}`
}

export function bookingPath(listingId: string, returnTo: string): string {
  const params = new URLSearchParams({ from: returnTo })
  return `#/booking/${listingId}?${params.toString()}`
}

export function checkoutPath(draftId: string, returnTo: string): string {
  const params = new URLSearchParams({ from: returnTo })
  return `#/checkout/${draftId}?${params.toString()}`
}

export function paymentGatewayPath(draftId: string, returnTo: string): string {
  const params = new URLSearchParams({ from: returnTo })
  return `#/gateway/${draftId}?${params.toString()}`
}

export function searchPath(category: CategorySlug | 'all', values: SearchValues): string {
  const params = new URLSearchParams()
  for (const [name, value] of Object.entries(values)) {
    if (value) {
      params.set(name, value)
    }
  }
  return `#/search/${category}?${params.toString()}`
}

export function readSearchValues(path: string): SearchValues {
  const queryIndex = path.indexOf('?')
  if (queryIndex === -1) {
    return {}
  }

  const values: SearchValues = {}
  new URLSearchParams(path.slice(queryIndex + 1)).forEach((value, name) => {
    values[name] = value
  })
  return values
}

export function navigateTo(path: string): void {
  window.location.hash = path.startsWith('#') ? path.slice(1) : path
}
