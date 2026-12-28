import { useState } from 'react'
import { getCategory } from './categories.ts'
import { listingPath } from '../../app/routing.ts'
import type { Listing } from '../../types/marketplace.ts'
import { trackEvent } from '../../services/analytics.ts'
import { isListingSaved, toggleSavedListing } from '../../services/discoveryService.ts'
import { formatPrice } from '../../services/formatters.ts'

interface ListingCardProps {
  listing: Listing
  returnTo: string
  trackingSource?: 'for_you' | 'weekend'
  onSavedChange?: (saved: boolean) => void
}

export function ListingCard({ listing, returnTo, trackingSource, onSavedChange }: ListingCardProps) {
  const category = getCategory(listing.category)
  const [isSaved, setIsSaved] = useState(() => isListingSaved(listing.id))
  const [saveError, setSaveError] = useState('')

  function trackOpen() {
    trackEvent('listing_opened', { category: listing.category, listingId: listing.id })
    if (trackingSource === 'for_you') {
      trackEvent('recommendation_clicked', { category: listing.category, listingId: listing.id })
    }
    if (trackingSource === 'weekend') {
      trackEvent('weekend_listing_clicked', { category: listing.category, listingId: listing.id })
    }
  }

  function toggleSaved() {
    setSaveError('')
    try {
      const saved = toggleSavedListing(listing.id)
      setIsSaved(saved)
      onSavedChange?.(saved)
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'The listing could not be saved.')
    }
  }

  return (
    <article className="listing-card">
      <a
        className={`listing-art tone-${category?.tone ?? 'green'}`}
        href={listingPath(listing.id, returnTo)}
        aria-label={`View ${listing.title}`}
        onClick={trackOpen}
      >
        <span className="listing-art-icon" aria-hidden="true">{category?.icon ?? '◇'}</span>
        <span className="listing-art-category">{category?.name}</span>
        <span className="listing-art-demo">DEMO LISTING</span>
      </a>
      <button
        aria-label={isSaved ? `Remove ${listing.title} from saved listings` : `Save ${listing.title}`}
        aria-pressed={isSaved}
        className={`listing-save-button ${isSaved ? 'listing-save-button-active' : ''}`}
        onClick={toggleSaved}
        type="button"
      >
        <span aria-hidden="true">{isSaved ? '♥' : '♡'}</span>
      </button>
      <div className="listing-card-content">
        <div className="listing-card-heading">
          <div>
            <p className="eyebrow">{listing.location}</p>
            <h3>
              <a
                href={listingPath(listing.id, returnTo)}
              onClick={trackOpen}
              >
                {listing.title}
              </a>
            </h3>
          </div>
          <span className="listing-rating" aria-label="Demo availability">●</span>
        </div>
        <p className="listing-provider">{listing.provider}</p>
        {listing.eventDate && (
          <p className="listing-event-date">
            {new Intl.DateTimeFormat('en', { weekday: 'short', month: 'short', day: 'numeric' })
              .format(new Date(`${listing.eventDate}T12:00:00`))}
          </p>
        )}
        <div className="listing-card-footer">
          <span><strong>{formatPrice(listing.price, listing.currency)}</strong> {listing.priceUnit}</span>
          <span className="availability-label">Demo availability</span>
        </div>
        {saveError && <p className="listing-save-error" role="alert">{saveError}</p>}
      </div>
    </article>
  )
}
