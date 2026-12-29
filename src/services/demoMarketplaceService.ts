import type { CategorySlug, DemoBooking, Listing, SearchValues } from '../types/marketplace.ts'

const demoDateStart = '2026-01-01'
const demoDateEnd = '2029-12-31'
const queryStopWords = new Set(['a', 'an', 'and', 'for', 'in', 'near', 'of', 'the', 'to', 'with'])

function formatLocalDate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function getUpcomingWeekendDates(today = new Date()): [string, string] {
  const saturday = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  const weekday = saturday.getDay()
  const daysUntilSaturday = weekday === 0 ? -1 : (6 - weekday)
  saturday.setDate(saturday.getDate() + daysUntilSaturday)
  const sunday = new Date(saturday)
  sunday.setDate(saturday.getDate() + 1)
  return [formatLocalDate(saturday), formatLocalDate(sunday)]
}

const [demoSaturday, demoSunday] = getUpcomingWeekendDates()

const demoListings: Listing[] = [
  {
    id: 'flight-coastline-accra',
    category: 'flights',
    title: 'Lagos to Accra, nonstop',
    provider: 'Northstar Air',
    location: 'Lagos, Nigeria → Accra, Ghana',
    description: 'A quick regional connection with a generous carry-on allowance and flexible departure times.',
    price: 185,
    currency: 'USD',
    priceUnit: 'per traveller',
    searchTerms: ['lagos', 'accra', 'flight', 'nonstop', 'regional'],
    highlights: ['Direct route', 'Carry-on included', 'Demo availability'],
    availability: 'available',
    availableFrom: demoDateStart,
    availableTo: demoDateEnd,
    capacity: 9,
  },
  {
    id: 'flight-sunbird-nairobi',
    category: 'flights',
    title: 'Abuja to Nairobi, one stop',
    provider: 'Sunbird Airways',
    location: 'Abuja, Nigeria → Nairobi, Kenya',
    description: 'A comfortable connection for a city break, with a convenient daytime arrival.',
    price: 420,
    currency: 'USD',
    priceUnit: 'per traveller',
    searchTerms: ['abuja', 'nairobi', 'flight', 'one stop', 'kenya'],
    highlights: ['One connection', 'Daytime arrival', 'Demo availability'],
    availability: 'available',
    availableFrom: demoDateStart,
    availableTo: demoDateEnd,
    capacity: 9,
  },
  {
    id: 'hotel-ember-house',
    category: 'hotels',
    title: 'The Ember House',
    provider: 'Ember Stays',
    location: 'Victoria Island, Lagos',
    description: 'A calm, design-led stay close to the city’s restaurants, galleries, and waterfront.',
    price: 142,
    currency: 'USD',
    priceUnit: 'per room / night',
    searchTerms: ['lagos', 'victoria island', 'hotel', 'boutique', 'city'],
    highlights: ['Breakfast available', 'Flexible check-in', 'Demo availability'],
    availability: 'available',
    availableFrom: demoDateStart,
    availableTo: demoDateEnd,
    capacity: 4,
  },
  {
    id: 'hotel-copper-palm',
    category: 'hotels',
    title: 'Copper Palm Hotel',
    provider: 'Copper Palm Collection',
    location: 'Osu, Accra',
    description: 'A bright, welcoming base for exploring Accra, with a courtyard pool and all-day dining.',
    price: 118,
    currency: 'USD',
    priceUnit: 'per room / night',
    searchTerms: ['accra', 'osu', 'hotel', 'pool', 'city'],
    highlights: ['Courtyard pool', 'On-site dining', 'Demo availability'],
    availability: 'available',
    availableFrom: demoDateStart,
    availableTo: demoDateEnd,
    capacity: 4,
  },
  {
    id: 'restaurant-salt-and-sage',
    category: 'restaurants',
    title: 'Salt & Sage',
    provider: 'Salt & Sage Dining',
    location: 'Ikoyi, Lagos',
    description: 'Seasonal plates and a relaxed dining room made for long lunches and easy evenings.',
    price: 34,
    currency: 'USD',
    priceUnit: 'average per person',
    searchTerms: ['lagos', 'ikoyi', 'restaurant', 'dining', 'seasonal', 'food'],
    highlights: ['Local ingredients', 'Vegetarian options', 'Demo reservation'],
    availability: 'available',
    availableFrom: demoDateStart,
    availableTo: demoDateEnd,
    capacity: 8,
  },
  {
    id: 'restaurant-terrace-table',
    category: 'restaurants',
    title: 'The Terrace Table',
    provider: 'Terrace Table Group',
    location: 'Labone, Accra',
    description: 'A neighbourhood favourite for modern West African cooking and an open-air terrace.',
    price: 28,
    currency: 'USD',
    priceUnit: 'average per person',
    searchTerms: ['accra', 'labone', 'restaurant', 'terrace', 'food', 'west african'],
    highlights: ['Outdoor seating', 'Group friendly', 'Demo reservation'],
    availability: 'available',
    availableFrom: demoDateStart,
    availableTo: demoDateEnd,
    capacity: 10,
  },
  {
    id: 'nightlife-blue-hour',
    category: 'nightlife',
    title: 'Blue Hour Cocktail Bar',
    provider: 'Blue Hour Hospitality',
    location: 'Victoria Island, Lagos',
    description: 'A lively cocktail bar with late-night DJs, a relaxed dance floor, and table reservations.',
    price: 22,
    currency: 'USD',
    priceUnit: 'average per guest',
    searchTerms: ['lagos', 'victoria island', 'nightlife', 'bar', 'club', 'cocktails', 'dj', 'reservation'],
    highlights: ['Cocktail bar', 'Late-night DJs', 'Demo reservation'],
    availability: 'available',
    availableFrom: demoDateStart,
    availableTo: demoDateEnd,
    capacity: 6,
  },
  {
    id: 'nightlife-highline-lounge',
    category: 'nightlife',
    title: 'Highline Rooftop Lounge',
    provider: 'Highline House',
    location: 'Westlands, Nairobi',
    description: 'A rooftop bar with city views, small plates, and a relaxed lounge atmosphere.',
    price: 18,
    currency: 'USD',
    priceUnit: 'from per guest',
    searchTerms: ['nairobi', 'westlands', 'nightlife', 'bar', 'rooftop bar', 'lounge', 'club'],
    highlights: ['Rooftop bar', 'Smart casual', 'Demo reservation'],
    availability: 'available',
    availableFrom: demoDateStart,
    availableTo: demoDateEnd,
    capacity: 8,
  },
  {
    id: 'event-open-air-sounds',
    category: 'events',
    title: 'Open Air Sounds',
    provider: 'Open Air Projects',
    location: 'Tarkwa Bay, Lagos',
    description: 'An open-air music gathering featuring emerging regional performers.',
    price: 16,
    currency: 'USD',
    priceUnit: 'per ticket',
    searchTerms: ['lagos', 'tarkwa bay', 'events', 'music', 'arts'],
    highlights: ['Live performances', 'Outdoor event', 'Demo ticket'],
    availability: 'available',
    availableFrom: demoDateStart,
    availableTo: demoDateEnd,
    capacity: 6,
    eventDate: demoSaturday,
  },
  {
    id: 'event-accra-table',
    category: 'events',
    title: 'Accra at the Table',
    provider: 'Gather Round Studio',
    location: 'Osu, Accra',
    description: 'A community food event celebrating local cooks, makers, and shared tables.',
    price: 12,
    currency: 'USD',
    priceUnit: 'per ticket',
    searchTerms: ['accra', 'osu', 'events', 'food', 'arts'],
    highlights: ['Food and culture', 'All ages', 'Demo ticket'],
    availability: 'available',
    availableFrom: demoDateStart,
    availableTo: demoDateEnd,
    capacity: 6,
    eventDate: demoSunday,
  },
  {
    id: 'package-cape-town',
    category: 'packages',
    title: 'Cape Town, at your pace',
    provider: 'Goodway Getaways',
    location: 'Cape Town, South Africa',
    description: 'A flexible city-and-coast escape with a curated stay and a choice of local experiences.',
    price: 690,
    currency: 'USD',
    priceUnit: 'per traveller',
    searchTerms: ['cape town', 'south africa', 'package', 'city break', 'beach escape'],
    highlights: ['Stay included', 'Choose an experience', 'Demo package'],
    availability: 'available',
    availableFrom: demoDateStart,
    availableTo: demoDateEnd,
    capacity: 6,
  },
  {
    id: 'package-nairobi-highlands',
    category: 'packages',
    title: 'Nairobi & the Highlands',
    provider: 'Atlas Weekends',
    location: 'Nairobi, Kenya',
    description: 'Pair a few days in the city with a guided highland stay and a slower pace.',
    price: 840,
    currency: 'USD',
    priceUnit: 'per traveller',
    searchTerms: ['nairobi', 'kenya', 'package', 'nature', 'highlands'],
    highlights: ['Two destinations', 'Guided experience', 'Demo package'],
    availability: 'available',
    availableFrom: demoDateStart,
    availableTo: demoDateEnd,
    capacity: 6,
  },
  {
    id: 'rental-garden-flat',
    category: 'vacation-rentals',
    title: 'Garden Flat on the Hill',
    provider: 'Open Door Homes',
    location: 'Camps Bay, Cape Town',
    description: 'A light-filled apartment with a private garden and room to unwind between outings.',
    price: 106,
    currency: 'USD',
    priceUnit: 'per night',
    searchTerms: ['cape town', 'camps bay', 'vacation rental', 'apartment', 'garden'],
    highlights: ['Entire apartment', 'Sleeps four', 'Demo availability'],
    availability: 'available',
    availableFrom: demoDateStart,
    availableTo: demoDateEnd,
    capacity: 4,
  },
  {
    id: 'rental-coast-cabin',
    category: 'vacation-rentals',
    title: 'Coastline Cabin',
    provider: 'Open Door Homes',
    location: 'Prampram, Ghana',
    description: 'A simple coastal hideaway with a generous deck and room for a small group.',
    price: 94,
    currency: 'USD',
    priceUnit: 'per night',
    searchTerms: ['ghana', 'prampram', 'vacation rental', 'cabin', 'coast'],
    highlights: ['Private deck', 'Sleeps six', 'Demo availability'],
    availability: 'available',
    availableFrom: demoDateStart,
    availableTo: demoDateEnd,
    capacity: 6,
  },
]

export function getDemoListings(category?: CategorySlug): Listing[] {
  return category
    ? demoListings.filter((listing) => listing.category === category)
    : demoListings
}

export function getDemoListing(id: string): Listing | undefined {
  return demoListings.find((listing) => listing.id === id)
}

export function calculateDemoTotal(listing: Listing, values: SearchValues): number {
  const nightsBetween = (start: string | undefined, end: string | undefined) => {
    if (!start || !end) {
      return 1
    }
    const nights = (Date.parse(`${end}T00:00:00Z`) - Date.parse(`${start}T00:00:00Z`)) / 86_400_000
    return Number.isFinite(nights) && nights > 0 ? nights : 1
  }

  let quantity = 1
  if (listing.category === 'flights') {
    quantity = Number(values.passengers) || 1
  } else if (listing.category === 'hotels') {
    quantity = (Number(values.rooms) || 1) * nightsBetween(values.checkIn, values.checkOut)
  } else if (listing.category === 'restaurants') {
    quantity = Number(values.partySize) || 1
  } else if (listing.category === 'nightlife') {
    quantity = Number(values.partySize) || 1
  } else if (listing.category === 'packages') {
    quantity = Number(values.travellers) || 1
  } else if (listing.category === 'vacation-rentals') {
    quantity = nightsBetween(values.checkIn, values.checkOut)
  }

  return listing.price * quantity
}

export function searchDemoListings(category: CategorySlug | undefined, values: SearchValues): Listing[] {
  return demoListings.filter((listing) => {
    if ((category && listing.category !== category) || listing.availability !== 'available') {
      return false
    }

    const searchableText = [
      listing.title,
      listing.provider,
      listing.location,
      listing.description,
      ...listing.searchTerms,
      ...listing.highlights,
    ]
      .join(' ')
      .toLocaleLowerCase()

    for (const [name, rawValue] of Object.entries(values)) {
      const value = rawValue.trim().toLocaleLowerCase()
      if (!value) {
        continue
      }

      if (name === 'query') {
        const queryTerms = (value.match(/[a-z0-9]+/g) ?? []).filter((term) => !queryStopWords.has(term))
        if (queryTerms.length === 0 || !queryTerms.every((term) => searchableText.includes(term))) {
          return false
        }
      } else if (['location', 'origin', 'destination', 'experienceType', 'venueType', 'eventType', 'packageType', 'propertyType'].includes(name)) {
        if (!searchableText.includes(value)) {
          return false
        }
      }

      if (name === 'eventDate' && listing.eventDate && value !== listing.eventDate) {
        return false
      }

      if (['departureDate', 'returnDate', 'checkIn', 'checkOut', 'date', 'eventDate'].includes(name)) {
        if (value < listing.availableFrom || value > listing.availableTo) {
          return false
        }
      }

      if (['passengers', 'guests', 'partySize', 'travellers', 'rooms'].includes(name)) {
        if (Number(value) > listing.capacity) {
          return false
        }
      }
    }

    return true
  })
}

export function getUpcomingWeekendRange(today = new Date()): { start: string; end: string } {
  const [start, end] = getUpcomingWeekendDates(today)
  return { start, end }
}

export function getDemoBookingEndDate(booking: Pick<DemoBooking, 'listingId' | 'searchDetails'>): string | undefined {
  const listing = getDemoListing(booking.listingId)
  if (!listing) {
    return undefined
  }

  const details = booking.searchDetails
  switch (listing.category) {
    case 'flights':
    case 'packages':
      return details.returnDate || details.departureDate
    case 'hotels':
    case 'vacation-rentals':
      return details.checkOut || details.checkIn
    case 'nightlife':
    case 'restaurants':
      return details.date
    case 'events':
      return details.eventDate
  }
}

export function isDemoBookingPast(booking: Pick<DemoBooking, 'listingId' | 'searchDetails'>, today = new Date()): boolean {
  const endDate = getDemoBookingEndDate(booking)
  return endDate !== undefined && endDate < formatLocalDate(today)
}
