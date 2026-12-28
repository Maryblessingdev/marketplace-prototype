import { useState } from 'react'
import { getSavedListings } from '../../services/discoveryService.ts'
import { ListingCard } from './ListingCard.tsx'
import type { Listing } from '../../types/marketplace.ts'

export function SavedListingsPage() {
  const [listings, setListings] = useState<Listing[]>(getSavedListings)

  return (
    <section className="section account-page">
      <div className="account-page-heading">
        <p className="eyebrow">YOUR LOCAL COLLECTION</p>
        <h1>Saved for later.</h1>
        <p>Listings you save stay in this browser. They are demo inventory, not live offers.</p>
      </div>
      {listings.length > 0 ? (
        <div className="listing-grid account-listing-grid">
          {listings.map((listing) => (
            <ListingCard
              key={listing.id}
              listing={listing}
              onSavedChange={() => setListings(getSavedListings())}
              returnTo="/saved"
            />
          ))}
        </div>
      ) : (
        <div className="empty-state account-empty">
          <span className="empty-state-icon" aria-hidden="true">♡</span>
          <p className="eyebrow">NOTHING SAVED YET</p>
          <h2>Keep good ideas close.</h2>
          <p>Use the heart on any demo listing to add it to your saved collection.</p>
          <a className="button button-dark" href="#/">Explore the marketplace</a>
        </div>
      )}
    </section>
  )
}
