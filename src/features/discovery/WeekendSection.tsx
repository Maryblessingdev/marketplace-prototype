import { useMemo, useState, type FormEvent } from 'react'
import { getUpcomingWeekendRange } from '../../services/demoMarketplaceService.ts'
import { getDiscoveryPreferences, getWeekendListings } from '../../services/discoveryService.ts'
import { trackEvent } from '../../services/analytics.ts'
import { ListingCard } from './ListingCard.tsx'

function formatDate(value: string, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat('en', options).format(new Date(`${value}T12:00:00`))
}

export function WeekendSection() {
  const defaultLocation = getDiscoveryPreferences().location
  const [draftLocation, setDraftLocation] = useState(defaultLocation)
  const [location, setLocation] = useState(defaultLocation)
  const range = getUpcomingWeekendRange()
  const listings = useMemo(() => getWeekendListings(location), [location])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextLocation = draftLocation.trim()
    setLocation(nextLocation)
    trackEvent('weekend_section_viewed', { location: nextLocation || 'all locations' })
  }

  return (
    <section className="discovery-section weekend-section" id="this-weekend" aria-labelledby="weekend-heading">
      <div className="section">
        <div className="section-heading weekend-section-heading">
          <div>
            <p className="eyebrow">HAPPENING THIS WEEKEND</p>
            <h2 id="weekend-heading">Make a plan for {formatDate(range.start, { month: 'short', day: 'numeric' })}–{formatDate(range.end, { month: 'short', day: 'numeric' })}.</h2>
            <p className="weekend-timezone">Dates use your device’s local timezone.</p>
          </div>
          <form className="weekend-location-form" onSubmit={handleSubmit}>
            <label className="field">
              <span>Choose an area</span>
              <input
                autoComplete="address-level2"
                onChange={(event) => setDraftLocation(event.target.value)}
                placeholder="All locations"
                value={draftLocation}
              />
            </label>
            <button className="button button-dark" type="submit">Update</button>
          </form>
        </div>
        <p className="weekend-context">
          {location ? `Showing demo events and nightlife near “${location}”.` : 'Showing platform-wide demo listings because no location has been selected.'}
        </p>
        {listings.length > 0 ? (
          <div className="listing-grid weekend-grid">
            {listings.map((listing) => (
              <ListingCard key={listing.id} listing={listing} returnTo="/" trackingSource="weekend" />
            ))}
          </div>
        ) : (
          <div className="discovery-empty weekend-empty">
            <strong>No demo listings match this weekend and area.</strong>
            <span>Try another location or browse all demo events and nightlife.</span>
            <button
              className="text-button weekend-reset"
              onClick={() => { setDraftLocation(''); setLocation('') }}
              type="button"
            >
              Show all locations
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
