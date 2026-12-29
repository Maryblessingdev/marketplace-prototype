import { calculateDemoTotal, getDemoListing, isDemoBookingPast } from './demoMarketplaceService.ts'
import { trackEvent } from './analytics.ts'
import type { BookingDetails, BookingDraft, DemoBooking, DemoPaymentMethod, PaymentAttempt } from '../types/marketplace.ts'

interface DemoTransactionState {
  drafts: BookingDraft[]
  bookings: DemoBooking[]
}

interface StoredDemoBooking extends Omit<DemoBooking, 'searchDetails' | 'status' | 'refundStatus' | 'cancelledAt'> {
  searchDetails?: DemoBooking['searchDetails']
  status?: DemoBooking['status']
  refundStatus?: DemoBooking['refundStatus']
  cancelledAt?: string
  cancellationRefundRequest?: { requestedAt: string }
}

interface StoredDemoTransactionState {
  drafts: BookingDraft[]
  bookings: StoredDemoBooking[]
}

export type DemoPaymentResult =
  | { status: 'succeeded'; booking: DemoBooking; reused: boolean }
  | { status: 'failed'; paymentReference: string }

const storageKey = 'marketplace-demo-transactions'

function readState(): DemoTransactionState {
  const stored = localStorage.getItem(storageKey)
  if (!stored) {
    return { drafts: [], bookings: [] }
  }

  try {
    const parsed = JSON.parse(stored) as StoredDemoTransactionState
    return {
      drafts: parsed.drafts,
      bookings: parsed.bookings.map((booking) => {
        const { cancellationRefundRequest, ...currentBooking } = booking
        const status = booking.status ?? (cancellationRefundRequest ? 'cancelled' : 'active')
        return {
          ...currentBooking,
          searchDetails: booking.searchDetails ?? {},
          status,
          refundStatus: booking.refundStatus ?? (
            status === 'cancelled' ? 'pending' : status === 'refunded' ? 'refunded' : 'not-applicable'
          ),
          cancelledAt: booking.cancelledAt ?? cancellationRefundRequest?.requestedAt,
        }
      }),
    }
  } catch (error) {
    console.error('Demo transaction records could not be read.', error)
    throw new Error('Your local demo booking records could not be loaded.', { cause: error })
  }
}

function writeState(state: DemoTransactionState): void {
  localStorage.setItem(storageKey, JSON.stringify(state))
}

function createReference(prefix: 'DRAFT' | 'PAY' | 'BOOK'): string {
  return `${prefix}-${crypto.randomUUID().replaceAll('-', '').slice(0, 12).toUpperCase()}`
}

export function createDemoBookingDraft(
  listingId: string,
  details: BookingDetails,
  searchDetails: BookingDraft['searchDetails'],
): BookingDraft {
  const listing = getDemoListing(listingId)
  if (!listing) {
    throw new Error('The selected demo listing could not be found.')
  }
  if (listing.availability !== 'available') {
    throw new Error('This listing is not available for a demo booking.')
  }

  const draft: BookingDraft = {
    id: createReference('DRAFT'),
    listingId,
    details,
    searchDetails: {
      ...searchDetails,
      ...(listing.category === 'events' && !searchDetails.eventDate && listing.eventDate
        ? { eventDate: listing.eventDate }
        : {}),
    },
    createdAt: new Date().toISOString(),
    paymentAttempts: [],
  }

  const state = readState()
  state.drafts.push(draft)
  writeState(state)
  trackEvent('booking_started', { category: listing.category, listingId })
  return draft
}

export function getDemoBookingDraft(id: string): BookingDraft | undefined {
  return readState().drafts.find((draft) => draft.id === id)
}

export function updateDemoBookingDraft(id: string, details: BookingDetails): BookingDraft {
  const state = readState()
  const draft = state.drafts.find((entry) => entry.id === id)
  if (!draft) {
    throw new Error('This demo booking draft could not be found.')
  }
  if (state.bookings.some((booking) => booking.draftId === id)) {
    throw new Error('This demo booking has already been paid and can no longer be edited.')
  }

  draft.details = details
  writeState(state)
  return draft
}

export function getDemoBooking(id: string): DemoBooking | undefined {
  return readState().bookings.find((booking) => booking.id === id)
}

export function getDemoBookings(): DemoBooking[] {
  return readState().bookings.slice().sort((first, second) =>
    second.createdAt.localeCompare(first.createdAt),
  )
}

export function cancelDemoBooking(bookingId: string): DemoBooking {
  const state = readState()
  const booking = state.bookings.find((entry) => entry.id === bookingId)
  if (!booking) {
    throw new Error('This demo booking could not be found.')
  }
  if (booking.status !== 'active') {
    throw new Error('Only active demo bookings can be cancelled.')
  }
  if (isDemoBookingPast(booking)) {
    throw new Error('A past demo booking can no longer be cancelled.')
  }

  booking.status = 'cancelled'
  booking.refundStatus = 'pending'
  booking.cancelledAt = new Date().toISOString()
  writeState(state)
  const listing = getDemoListing(booking.listingId)
  trackEvent('booking_cancelled', {
    bookingId,
    category: listing?.category ?? 'unknown',
  })
  return booking
}

export function recordDemoRefundCompletion(bookingId: string): DemoBooking {
  const state = readState()
  const booking = state.bookings.find((entry) => entry.id === bookingId)
  if (!booking) {
    throw new Error('This demo booking could not be found.')
  }
  if (booking.status === 'refunded') {
    return booking
  }
  if (booking.status !== 'cancelled' || booking.refundStatus !== 'pending') {
    throw new Error('A refund can only be recorded after a demo booking is cancelled.')
  }

  booking.status = 'refunded'
  booking.refundStatus = 'refunded'
  booking.refundedAt = new Date().toISOString()
  writeState(state)
  const listing = getDemoListing(booking.listingId)
  trackEvent('refund_completed', {
    bookingId,
    category: listing?.category ?? 'unknown',
  })
  return booking
}

export function processDemoPayment(
  draftId: string,
  outcome: 'succeeded' | 'failed',
  method: DemoPaymentMethod,
): DemoPaymentResult {
  const state = readState()
  const draft = state.drafts.find((entry) => entry.id === draftId)
  if (!draft) {
    throw new Error('This demo checkout could not be found. Start again from a listing.')
  }

  const existingBooking = state.bookings.find((booking) => booking.draftId === draftId)
  if (existingBooking) {
    return { status: 'succeeded', booking: existingBooking, reused: true }
  }

  const listing = getDemoListing(draft.listingId)
  if (!listing) {
    throw new Error('The listing for this demo checkout could not be found.')
  }

  const attempt: PaymentAttempt = {
    reference: createReference('PAY'),
    status: outcome,
    method,
    createdAt: new Date().toISOString(),
  }
  draft.paymentAttempts.push(attempt)

  if (outcome === 'failed') {
    writeState(state)
    trackEvent('payment_failed', { category: listing.category, listingId: listing.id })
    return { status: 'failed', paymentReference: attempt.reference }
  }

  const booking: DemoBooking = {
    id: createReference('BOOK'),
    draftId,
    listingId: listing.id,
    paymentReference: attempt.reference,
    paymentMethod: method,
    customerName: draft.details.fullName,
    customerEmail: draft.details.email,
    searchDetails: draft.searchDetails,
    amount: calculateDemoTotal(listing, draft.searchDetails),
    currency: listing.currency,
    createdAt: new Date().toISOString(),
    paymentStatus: 'succeeded',
    escrowStatus: 'held-in-demo-escrow',
    status: 'active',
    refundStatus: 'not-applicable',
  }
  state.bookings.push(booking)
  writeState(state)
  trackEvent('payment_succeeded', { category: listing.category, listingId: listing.id })
  return { status: 'succeeded', booking, reused: false }
}
