import { getDemoListing, getDemoListings, getUpcomingWeekendRange } from './demoMarketplaceService.ts'
import { getTrackedEvents, trackEvent } from './analytics.ts'
import { getDemoBookings } from './demoTransactionService.ts'
import type { CategorySlug, DiscoveryPreferences, Listing } from '../types/marketplace.ts'

const preferencesStorageKey = 'marketplace-demo-discovery-preferences'
const wishlistStorageKey = 'marketplace-demo-wishlist'
const defaultPreferences: DiscoveryPreferences = { interests: [], location: '', maxPrice: null }

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function readStoredJson(key: string): unknown {
  try {
    const stored = localStorage.getItem(key)
    return stored ? JSON.parse(stored) as unknown : undefined
  } catch (error) {
    console.error(`Demo data in ${key} could not be read.`, error)
    return undefined
  }
}

export function getDiscoveryPreferences(): DiscoveryPreferences {
  const stored = readStoredJson(preferencesStorageKey)
  if (stored === undefined) {
    return defaultPreferences
  }

  if (
    !isRecord(stored)
    || !Array.isArray(stored.interests)
    || typeof stored.location !== 'string'
    || !(typeof stored.maxPrice === 'number' || stored.maxPrice === null)
    || (typeof stored.maxPrice === 'number' && (!Number.isFinite(stored.maxPrice) || stored.maxPrice < 0))
  ) {
    console.error('Stored demo discovery preferences have an invalid shape.')
    return defaultPreferences
  }

  const interests = stored.interests.filter((interest): interest is CategorySlug =>
    typeof interest === 'string'
    && getDemoListings().some((listing) => listing.category === interest),
  )

  return { interests, location: stored.location, maxPrice: stored.maxPrice }
}

export function saveDiscoveryPreferences(preferences: DiscoveryPreferences): void {
  try {
    localStorage.setItem(preferencesStorageKey, JSON.stringify(preferences))
  } catch (error) {
    console.error('Demo discovery preferences could not be saved.', error)
    throw new Error('Your preferences could not be saved in this browser.', { cause: error })
  }
  trackEvent('preferences_updated', {
    interests: preferences.interests.join(','),
    location: preferences.location,
  })
}

export function getSavedListingIds(): string[] {
  const stored = readStoredJson(wishlistStorageKey)
  if (!Array.isArray(stored)) {
    if (stored !== undefined) {
      console.error('Stored demo wishlist has an invalid shape.')
    }
    return []
  }
  return stored.filter((id): id is string => typeof id === 'string')
}

export function isListingSaved(listingId: string): boolean {
  return getSavedListingIds().includes(listingId)
}

export function toggleSavedListing(listingId: string): boolean {
  const saved = new Set(getSavedListingIds())
  const shouldSave = !saved.has(listingId)
  if (shouldSave) {
    saved.add(listingId)
  } else {
    saved.delete(listingId)
  }

  try {
    localStorage.setItem(wishlistStorageKey, JSON.stringify([...saved]))
  } catch (error) {
    console.error('Demo wishlist could not be updated.', error)
    throw new Error('Your saved listings could not be updated in this browser.', { cause: error })
  }

  trackEvent(shouldSave ? 'wishlist_added' : 'wishlist_removed', { listingId })
  window.dispatchEvent(new Event('marketplace-demo-signal-updated'))
  return shouldSave
}

export function getSavedListings(): Listing[] {
  const savedIds = new Set(getSavedListingIds())
  return getDemoListings().filter((listing) => savedIds.has(listing.id))
}

export function getForYouListings(
  preferences = getDiscoveryPreferences(),
  limit = 6,
): Listing[] {
  const events = getTrackedEvents()
  const recentSearchCategories = events
    .filter((event) => event.name === 'search_submitted')
    .slice(-12)
    .map((event) => event.properties.category)
  const openedListings = events
    .filter((event) => event.name === 'listing_opened' || event.name === 'recommendation_clicked')
    .slice(-20)
    .map((event) => event.properties.listingId)
  const bookedCategories = getDemoBookings()
    .map((booking) => getDemoListing(booking.listingId)?.category)
    .filter((category): category is CategorySlug => category !== undefined)
  const savedIds = new Set(getSavedListingIds())
  const preferredLocation = preferences.location.trim().toLocaleLowerCase()

  const ranked = getDemoListings()
    .filter((listing) => listing.availability === 'available')
    .filter((listing) => preferences.maxPrice === null || listing.price <= preferences.maxPrice)
    .map((listing, index) => {
      const lowerLocation = listing.location.toLocaleLowerCase()
      const matchesLocation = preferredLocation !== ''
        && (lowerLocation.includes(preferredLocation)
          || listing.searchTerms.some((term) => term.toLocaleLowerCase().includes(preferredLocation)))
      const recentCategoryInterest = recentSearchCategories.includes(listing.category)
      const previousBookingInterest = bookedCategories.includes(listing.category)
      const engagementScore = openedListings.filter((id) => id === listing.id).length
      const score = (preferences.interests.includes(listing.category) ? 5 : 0)
        + (matchesLocation ? 4 : 0)
        + (recentCategoryInterest ? 2 : 0)
        + (previousBookingInterest ? 1 : 0)
        + engagementScore
        + (savedIds.has(listing.id) ? 1 : 0)

      return { listing, index, score }
    })
    .sort((first, second) => second.score - first.score || first.index - second.index)

  const diversified = ranked.filter(({ listing }, index) =>
    ranked.findIndex((entry) => entry.listing.category === listing.category) === index,
  )
  const selectedIds = new Set(diversified.slice(0, limit).map(({ listing }) => listing.id))
  for (const { listing } of ranked) {
    if (selectedIds.size >= limit) {
      break
    }
    selectedIds.add(listing.id)
  }

  return ranked
    .filter(({ listing }) => selectedIds.has(listing.id))
    .slice(0, limit)
    .map(({ listing }) => listing)
}

export function getWeekendListings(location = ''): Listing[] {
  const { start, end } = getUpcomingWeekendRange()
  const preferredLocation = location.trim().toLocaleLowerCase()

  return getDemoListings().filter((listing) => {
    if (listing.availability !== 'available') {
      return false
    }

    if (listing.category === 'events') {
      if (!listing.eventDate || listing.eventDate < start || listing.eventDate > end) {
        return false
      }
    } else if (
      listing.category !== 'nightlife'
      || listing.availableFrom > end
      || listing.availableTo < start
    ) {
      return false
    }

    if (!preferredLocation) {
      return true
    }

    return listing.location.toLocaleLowerCase().includes(preferredLocation)
      || listing.searchTerms.some((term) => term.toLocaleLowerCase().includes(preferredLocation))
  })
}
