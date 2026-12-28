import { bookingPath, navigateTo } from '../../app/routing.ts'
import { getDemoListing } from '../../services/demoMarketplaceService.ts'
import { formatPrice } from '../../services/formatters.ts'
import type { Listing } from '../../types/marketplace.ts'
import { getCategory } from './categories.ts'

interface ListingDetailsPageProps {
  listingId: string
  returnTo: string
}

function ListingDetails({ listing, returnTo }: { listing: Listing; returnTo: string }) {
  const category = getCategory(listing.category)

  return (
    <section className="section details-page">
      <button className="text-button back-link dark-back-link" onClick={() => navigateTo(returnTo)} type="button">
        ← Back to results
      </button>
      <div className={`details-art tone-${category?.tone ?? 'green'}`}>
        <div className="details-art-heading">
          <span className="demo-pill">FICTIONAL DEMO LISTING</span>
          <span className="details-art-icon" aria-hidden="true">{category?.icon ?? '◇'}</span>
        </div>
        <span className="details-art-category">{category?.name}</span>
        <span className="details-art-decoration" aria-hidden="true">✦</span>
      </div>
      <div className="details-layout">
        <div className="details-main">
          <p className="eyebrow">{category?.name.toUpperCase()} · {listing.location}</p>
          <h1>{listing.title}</h1>
          <p className="details-provider">Provided in this demo by {listing.provider}</p>
          <p className="details-description">{listing.description}</p>

          <div className="details-divider" />
          <h2>At a glance</h2>
          <ul className="highlight-list">
            {listing.highlights.map((highlight) => <li key={highlight}><span aria-hidden="true">✓</span>{highlight}</li>)}
          </ul>

          <div className="demo-warning">
            <strong>Demo listing, not a live offer.</strong>
            <span>Price, availability, supplier terms, and fulfillment have not been verified with a provider.</span>
          </div>
        </div>
        <aside className="booking-aside">
          <p className="eyebrow">DEMO PRICE</p>
          <p className="details-price">{formatPrice(listing.price, listing.currency)}<span> {listing.priceUnit}</span></p>
          <p className="aside-copy">This sample price is for demonstration only. No real purchase will be made.</p>
          <button
            className="button button-primary button-full"
            disabled={listing.availability !== 'available'}
            onClick={() => {
              navigateTo(bookingPath(listing.id, returnTo))
            }}
            type="button"
          >
            Continue to demo booking <span aria-hidden="true">→</span>
          </button>
          <div className="aside-reassurance"><span aria-hidden="true">ⓘ</span> Demo only · No payment details collected</div>
        </aside>
      </div>
    </section>
  )
}

export function ListingDetailsPage({ listingId, returnTo }: ListingDetailsPageProps) {
  const listing = getDemoListing(listingId)

  if (!listing) {
    return (
      <section className="message-panel">
        <p className="eyebrow">LISTING NOT FOUND</p>
        <h1>We can’t find that demo listing.</h1>
        <button className="button button-dark" onClick={() => navigateTo('/')} type="button">Return to explore</button>
      </section>
    )
  }

  return <ListingDetails listing={listing} returnTo={returnTo} />
}
