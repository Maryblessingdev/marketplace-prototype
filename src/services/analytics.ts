export type AnalyticsEventName =
  | 'category_opened'
  | 'search_submitted'
  | 'listing_opened'
  | 'booking_started'
  | 'payment_succeeded'
  | 'payment_failed'
  | 'booking_confirmed'

interface AnalyticsEvent {
  name: AnalyticsEventName
  occurredAt: string
  properties: Record<string, string>
}

const storageKey = 'marketplace-demo-analytics'

export function trackEvent(name: AnalyticsEventName, properties: Record<string, string>): void {
  const event: AnalyticsEvent = {
    name,
    occurredAt: new Date().toISOString(),
    properties,
  }

  try {
    const stored = localStorage.getItem(storageKey)
    const events = stored ? (JSON.parse(stored) as AnalyticsEvent[]) : []
    events.push(event)
    localStorage.setItem(storageKey, JSON.stringify(events))
  } catch (error) {
    console.error('Demo analytics event could not be stored.', error)
  }
}
