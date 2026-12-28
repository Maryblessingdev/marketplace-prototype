import { getCategory } from './categories.ts'
import { listingPath } from '../../app/routing.ts'
import type { Listing } from '../../types/marketplace.ts'
import { trackEvent } from '../../services/analytics.ts'

interface ListingCardProps {
  listing: Listing
  returnTo: string
}

export function formatPrice(amount: number, currency: string): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount)
}

export function ListingCard({ listing, returnTo }: ListingCardProps) {
  const category = getCategory(listing.category)

  return (
    <article className="listing-card">
      <a
        className={`listing-art tone-${category?.tone ?? 'green'}`}
        href={listingPath(listing.id, returnTo)}
        aria-label={`View ${listing.title}`}
        onClick={() => trackEvent('listing_opened', { category: listing.category, listingId: listing.id })}
      >
        <span className="listing-art-icon" aria-hidden="true">{category?.icon ?? '◇'}</span>
        <span className="listing-art-category">{category?.name}</span>
        <span className="listing-art-demo">DEMO LISTING</span>
      </a>
      <div className="listing-card-content">
        <div className="listing-card-heading">
          <div>
            <p className="eyebrow">{listing.location}</p>
            <h3>
              <a
                href={listingPath(listing.id, returnTo)}
                onClick={() => trackEvent('listing_opened', { category: listing.category, listingId: listing.id })}
              >
                {listing.title}
              </a>
            </h3>
          </div>
          <span className="listing-rating" aria-label="Demo availability">●</span>
        </div>
        <p className="listing-provider">{listing.provider}</p>
        <div className="listing-card-footer">
          <span><strong>{formatPrice(listing.price, listing.currency)}</strong> {listing.priceUnit}</span>
          <span className="availability-label">Demo availability</span>
        </div>
      </div>
    </article>
  )
}
