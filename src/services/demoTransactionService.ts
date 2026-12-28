import { calculateDemoTotal, getDemoListing } from './demoMarketplaceService.ts'
import { trackEvent } from './analytics.ts'
import type { BookingDetails, BookingDraft, DemoBooking, PaymentAttempt } from '../types/marketplace.ts'

interface DemoTransactionState {
  drafts: BookingDraft[]
  bookings: DemoBooking[]
}

export type DemoPaymentResult =
  | { status: 'succeeded'; booking: DemoBooking; reused: boolean }
  | { status: 'failed'; paymentReference: string }

const storageKey = 'marketplace-demo-transactions'

function readState(): DemoTransactionState {
  const stored = localStorage.getItem(storageKey)
  return stored
    ? (JSON.parse(stored) as DemoTransactionState)
    : { drafts: [], bookings: [] }
}

function writeState(state: DemoTransactionState): void {
  localStorage.setItem(storageKey, JSON.stringify(state))
}

function createReference(prefix: 'DRAFT' | 'PAY' | 'BOOK' | 'REQ'): string {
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
    searchDetails,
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

export function requestDemoCancellationRefund(bookingId: string): DemoBooking {
  const state = readState()
  const booking = state.bookings.find((entry) => entry.id === bookingId)
  if (!booking) {
    throw new Error('This demo booking could not be found.')
  }
  if (booking.fulfillmentStatus !== 'awaiting-supplier') {
    throw new Error('A request can only be recorded for an unfulfilled demo booking.')
  }
  if (booking.cancellationRefundRequest) {
    return booking
  }

  booking.cancellationRefundRequest = {
    reference: createReference('REQ'),
    requestedAt: new Date().toISOString(),
    status: 'requested',
  }
  writeState(state)
  trackEvent('cancellation_refund_requested', { bookingId })
  return booking
}

export function processDemoPayment(
  draftId: string,
  outcome: 'succeeded' | 'failed',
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
    customerName: draft.details.fullName,
    customerEmail: draft.details.email,
    searchDetails: draft.searchDetails,
    amount: calculateDemoTotal(listing, draft.searchDetails),
    currency: listing.currency,
    createdAt: new Date().toISOString(),
    paymentStatus: 'succeeded',
    escrowStatus: 'held-in-demo-escrow',
    fulfillmentStatus: 'awaiting-supplier',
  }
  state.bookings.push(booking)
  writeState(state)
  trackEvent('payment_succeeded', { category: listing.category, listingId: listing.id })
  trackEvent('booking_confirmed', { category: listing.category, listingId: listing.id })
  return { status: 'succeeded', booking, reused: false }
}
