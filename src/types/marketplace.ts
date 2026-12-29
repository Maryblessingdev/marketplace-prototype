export const categorySlugs = [
  'flights',
  'hotels',
  'restaurants',
  'nightlife',
  'events',
  'packages',
  'vacation-rentals',
] as const

export type CategorySlug = (typeof categorySlugs)[number]

export type SearchFieldType = 'text' | 'date' | 'number' | 'time' | 'select'

export interface SearchField {
  name: string
  label: string
  type: SearchFieldType
  required?: boolean
  placeholder?: string
  min?: number
  max?: number
  defaultValue?: string
  options?: ReadonlyArray<{ label: string; value: string }>
}

export interface MarketplaceCategory {
  slug: CategorySlug
  name: string
  singular: string
  icon: string
  description: string
  tone: string
}

export interface Listing {
  id: string
  category: CategorySlug
  title: string
  provider: string
  location: string
  description: string
  price: number
  currency: string
  priceUnit: string
  searchTerms: string[]
  highlights: string[]
  availability: 'available' | 'unavailable'
  availableFrom: string
  availableTo: string
  capacity: number
  eventDate?: string
}

export type SearchValues = Record<string, string>

export interface DiscoveryPreferences {
  interests: CategorySlug[]
  location: string
  maxPrice: number | null
}

export interface BookingDetails {
  fullName: string
  email: string
  phone: string
  specialRequests: string
}

export interface BookingDraft {
  id: string
  listingId: string
  details: BookingDetails
  searchDetails: SearchValues
  createdAt: string
  paymentAttempts: PaymentAttempt[]
}

export type DemoPaymentMethod = 'card' | 'bank-transfer' | 'mobile-money' | 'ussd'

export interface PaymentAttempt {
  reference: string
  status: 'succeeded' | 'failed'
  method?: DemoPaymentMethod
  createdAt: string
}

export interface DemoBooking {
  id: string
  draftId: string
  listingId: string
  paymentReference: string
  paymentMethod?: DemoPaymentMethod
  customerName: string
  customerEmail: string
  searchDetails: SearchValues
  amount: number
  currency: string
  createdAt: string
  paymentStatus: 'succeeded'
  escrowStatus: 'held-in-demo-escrow'
  status: 'active' | 'cancelled' | 'refunded'
  refundStatus: 'not-applicable' | 'pending' | 'refunded'
  cancelledAt?: string
  refundedAt?: string
}
