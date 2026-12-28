export type AnalyticsEventName =
  | 'category_opened'
  | 'search_submitted'
  | 'listing_opened'
  | 'booking_started'
  | 'payment_succeeded'
  | 'payment_failed'
  | 'booking_confirmed'
  | 'recommendation_impression'
  | 'recommendation_clicked'
  | 'weekend_section_viewed'
  | 'weekend_listing_clicked'
  | 'wishlist_added'
  | 'wishlist_removed'
  | 'preferences_updated'
  | 'booking_dashboard_opened'
  | 'cancellation_refund_requested'

interface AnalyticsEvent {
  name: AnalyticsEventName
  occurredAt: string
  properties: Record<string, string>
}

const storageKey = 'marketplace-demo-analytics'

export interface AnalyticsEvent {
  name: AnalyticsEventName
  occurredAt: string
  properties: Record<string, string>
}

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

export function getTrackedEvents(): AnalyticsEvent[] {
  try {
    const stored = localStorage.getItem(storageKey)
    if (!stored) {
      return []
    }

    const parsed: unknown = JSON.parse(stored)
    if (!Array.isArray(parsed)) {
      throw new Error('Stored demo analytics are not a list.')
    }

    return parsed.filter((event): event is AnalyticsEvent =>
      typeof event === 'object'
      && event !== null
      && 'name' in event
      && 'occurredAt' in event
      && 'properties' in event,
    )
  } catch (error) {
    console.error('Demo analytics events could not be read.', error)
    return []
  }
}
