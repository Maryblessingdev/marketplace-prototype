import type { CategorySlug, MarketplaceCategory, SearchField } from '../../types/marketplace.ts'
import { eventSearchFields } from '../events/searchFields.ts'
import { flightSearchFields } from '../flights/searchFields.ts'
import { hotelSearchFields } from '../hotels/searchFields.ts'
import { nightlifeSearchFields } from '../nightlife/searchFields.ts'
import { packageSearchFields } from '../packages/searchFields.ts'
import { restaurantSearchFields } from '../restaurants/searchFields.ts'
import { vacationRentalSearchFields } from '../vacation-rentals/searchFields.ts'

export const categories: MarketplaceCategory[] = [
  {
    slug: 'flights',
    name: 'Flights',
    singular: 'flight',
    icon: '✈',
    description: 'Find your next way out there.',
    tone: 'sky',
  },
  {
    slug: 'hotels',
    name: 'Hotels',
    singular: 'hotel',
    icon: '⌂',
    description: 'A better stay starts here.',
    tone: 'blue',
  },
  {
    slug: 'restaurants',
    name: 'Restaurants',
    singular: 'restaurant',
    icon: '◉',
    description: 'Make room for something good.',
    tone: 'orange',
  },
  {
    slug: 'nightlife',
    name: 'Nightlife',
    singular: 'bar or club',
    icon: '✦',
    description: 'Find a bar or club for your kind of night.',
    tone: 'violet',
  },
  {
    slug: 'events',
    name: 'Events',
    singular: 'event',
    icon: '▦',
    description: 'Be where it is happening.',
    tone: 'pink',
  },
  {
    slug: 'packages',
    name: 'Vacation packages',
    singular: 'package',
    icon: '◇',
    description: 'The whole getaway, thoughtfully put together.',
    tone: 'green',
  },
  {
    slug: 'vacation-rentals',
    name: 'Vacation rentals',
    singular: 'vacation rental',
    icon: '⌂',
    description: 'Find a place that feels like yours.',
    tone: 'yellow',
  },
]

export const searchFields: Record<CategorySlug, SearchField[]> = {
  flights: flightSearchFields,
  hotels: hotelSearchFields,
  restaurants: restaurantSearchFields,
  nightlife: nightlifeSearchFields,
  events: eventSearchFields,
  packages: packageSearchFields,
  'vacation-rentals': vacationRentalSearchFields,
}

export function getCategory(slug: string): MarketplaceCategory | undefined {
  return categories.find((category) => category.slug === slug)
}

export function isCategorySlug(value: string): value is CategorySlug {
  return categories.some((category) => category.slug === value)
}
