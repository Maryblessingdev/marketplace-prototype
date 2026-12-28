import { getDemoListings, getUpcomingWeekendRange } from './demoMarketplaceService.ts'
import { getTrackedEvents, trackEvent } from './analytics.ts'
import type { CategorySlug, DiscoveryPreferences, Listing } from '../types/marketplace.ts'

const preferencesStorageKey = 'marketplace-demo-discovery-preferences'
const wishlistStorageKey = 'marketplace-demo-wishlist'
const defaultPreferences: DiscoveryPreferences = { interests: [], location: '', maxPrice: null }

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
  if (
    typeof stored !== 'object'
    || stored === null
    || !('interests' in stored)
    || !('location' in stored)
    || !('maxPrice' in stored)
    || !Array.isArray(stored.interests)
    || typeof stored.location !== 'string'
    || !(typeof stored.maxPrice === 'number' || stored.maxPrice === null)
  ) {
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
    throw new Error('Your preferences could not be saved in this browser.')
  }
  trackEvent('preferences_updated', {
    interests: preferences.interests.join(','),
    location: preferences.location,
  })
}

export function getSavedListingIds(): string[] {
  const stored = readStoredJson(wishlistStorageKey)
  if (!Array.isArray(stored)) {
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
    throw new Error('Your saved listings could not be updated in this browser.')
  }

  trackEvent(shouldSave ? 'wishlist_added' : 'wishlist_removed', { listingId })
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
      const engagementScore = openedListings.filter((id) => id === listing.id).length
      const score = (preferences.interests.includes(listing.category) ? 5 : 0)
        + (matchesLocation ? 4 : 0)
        + (recentCategoryInterest ? 2 : 0)
        + engagementScore
        + (savedIds.has(listing.id) ? 1 : 0)

      return { listing, index, score }
    })
    .sort((first, second) => second.score - first.score || first.index - second.index)

  return ranked.slice(0, limit).map(({ listing }) => listing)
}

export function getWeekendListings(location = ''): Listing[] {
  const { start, end } = getUpcomingWeekendRange()
  const preferredLocation = location.trim().toLocaleLowerCase()

  return getDemoListings().filter((listing) => {
    if (
      listing.availability !== 'available'
      || (listing.category !== 'events' && listing.category !== 'nightlife')
      || !listing.eventDate
      || listing.eventDate < start
      || listing.eventDate > end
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
