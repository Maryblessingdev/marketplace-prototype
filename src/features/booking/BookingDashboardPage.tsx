import { useEffect, useMemo, useState } from 'react'
import { cancelDemoBooking, getDemoBookings } from '../../services/demoTransactionService.ts'
import { getDemoBookingEndDate, getDemoListing, isDemoBookingPast } from '../../services/demoMarketplaceService.ts'
import { trackEvent } from '../../services/analytics.ts'
import { formatPaymentMethod, formatPrice } from '../../services/formatters.ts'
import { getCategory } from '../discovery/categories.ts'
import type { DemoBooking } from '../../types/marketplace.ts'

type BookingFilter = 'active' | 'past' | 'cancelled'

function formatBookingDate(value: string): string {
  return new Intl.DateTimeFormat('en', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}

function getBookingFilter(booking: DemoBooking): BookingFilter {
  if (booking.status === 'cancelled' || booking.status === 'refunded') {
    return 'cancelled'
  }
  return isDemoBookingPast(booking) ? 'past' : 'active'
}

export function BookingDashboardPage() {
  const [bookings, setBookings] = useState(getDemoBookings)
  const [selectedFilter, setSelectedFilter] = useState<BookingFilter>('active')
  const [error, setError] = useState('')
  const [statusMessage, setStatusMessage] = useState('')

  useEffect(() => {
    trackEvent('booking_dashboard_opened', { bookingCount: String(bookings.length) })
  }, [bookings.length])

  const visibleBookings = useMemo(
    () => bookings.filter((booking) => getBookingFilter(booking) === selectedFilter),
    [bookings, selectedFilter],
  )

  function getCount(filter: BookingFilter): number {
    return bookings.filter((booking) => getBookingFilter(booking) === filter).length
  }

  function handleCancellation(bookingId: string) {
    setError('')
    setStatusMessage('')
    try {
      cancelDemoBooking(bookingId)
      setBookings(getDemoBookings())
      setSelectedFilter('cancelled')
      setStatusMessage('Booking cancelled. Refund status is pending.')
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'The booking could not be cancelled.')
    }
  }

  return (
    <section className="section account-page">
      <div className="account-page-heading">
        <div>
          <p className="eyebrow">YOUR BOOKINGS · LOCAL DEMO</p>
          <h1>Your plans, in one place.</h1>
          <p>View bookings made in this browser, including active, past, and cancelled plans.</p>
        </div>
      </div>

      <div className="dashboard-status-strip">
        <span aria-hidden="true">ⓘ</span>
        <p>Demo bookings are stored in this browser. Cancelling marks a booking cancelled immediately; its refund stays pending until refund completion is recorded. No funds move in this demo.</p>
      </div>

      {error && <p className="form-error dashboard-error" role="alert">{error}</p>}
      {statusMessage && <p className="success-note booking-action-message" role="status">{statusMessage}</p>}

      <div className="booking-filter-tabs" role="group" aria-label="Filter bookings by status">
        {([
          ['active', 'Active'],
          ['past', 'Past'],
          ['cancelled', 'Cancelled'],
        ] as const).map(([filter, label]) => (
          <button
            aria-pressed={selectedFilter === filter}
            className={`booking-filter-button ${selectedFilter === filter ? 'booking-filter-button-selected' : ''}`}
            key={filter}
            onClick={() => { setSelectedFilter(filter); setStatusMessage('') }}
            type="button"
          >
            {label}<span>{getCount(filter)}</span>
          </button>
        ))}
      </div>

      {visibleBookings.length > 0 ? (
        <div className="booking-list">
          {visibleBookings.map((booking) => {
            const listing = getDemoListing(booking.listingId)
            const category = listing ? getCategory(listing.category) : undefined
            if (!listing) {
              return <article className="booking-record" key={booking.id}><p>Listing details are unavailable for booking {booking.id}.</p></article>
            }

            const bookingFilter = getBookingFilter(booking)
            const bookingStatus = booking.status === 'refunded'
              ? 'Refunded'
              : booking.status === 'cancelled'
                ? 'Cancelled'
                : bookingFilter === 'past'
                  ? 'Past'
                  : 'Active'
            const experienceEndDate = getDemoBookingEndDate(booking)

            return (
              <article className="booking-record" key={booking.id}>
                <div className={`booking-record-icon tone-${category?.tone ?? 'green'}`} aria-hidden="true">{category?.icon ?? '◇'}</div>
                <div className="booking-record-main">
                  <div className="booking-record-heading">
                    <div>
                      <p className="eyebrow">{category?.name.toUpperCase()} · {listing.location}</p>
                      <h2>{listing.title}</h2>
                    </div>
                    <span className={`booking-status status-${bookingStatus.toLocaleLowerCase()}`}>{bookingStatus}</span>
                  </div>
                  <p className="booking-record-date">
                    Booked {formatBookingDate(booking.createdAt)}
                    {experienceEndDate && ` · Experience date ${new Intl.DateTimeFormat('en', { dateStyle: 'medium' }).format(new Date(`${experienceEndDate}T12:00:00`))}`}
                  </p>
                  <div className="booking-record-meta">
                    <span><small>Platform booking ID</small><strong>{booking.id}</strong></span>
                    <span><small>Payment reference</small><strong>{booking.paymentReference}</strong></span>
                    {booking.paymentMethod && (
                      <span><small>Payment method</small><strong>{formatPaymentMethod(booking.paymentMethod)}</strong></span>
                    )}
                    <span><small>Payment status</small><strong>Simulated success</strong></span>
                    <span><small>Demo total</small><strong>{formatPrice(booking.amount, booking.currency)}</strong></span>
                  </div>
                  {booking.status === 'cancelled' && (
                    <div className="cancellation-state" role="status">
                      <strong>Cancelled{booking.cancelledAt ? ` on ${formatBookingDate(booking.cancelledAt)}` : ''}</strong>
                      <span>Refund pending{booking.refundStatus === 'pending' ? '' : ' status update'}; the demo does not process refunds.</span>
                    </div>
                  )}
                  {booking.status === 'refunded' && (
                    <div className="cancellation-state cancellation-state-refunded" role="status">
                      <strong>Refunded{booking.refundedAt ? ` on ${formatBookingDate(booking.refundedAt)}` : ''}</strong>
                      <span>The refund completion status was recorded for this demo booking.</span>
                    </div>
                  )}
                  <div className="booking-record-actions">
                    <a className="text-button booking-details-link" href={`#/confirmation/${booking.id}`}>View booking details</a>
                    {booking.status === 'active' && bookingFilter === 'active' && (
                      <button
                        className="button button-outline cancel-booking-button"
                        onClick={() => handleCancellation(booking.id)}
                        type="button"
                      >
                        Cancel booking
                      </button>
                    )}
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      ) : (
        <div className="empty-state account-empty">
          <span className="empty-state-icon" aria-hidden="true">{selectedFilter === 'cancelled' ? '↶' : '◇'}</span>
          <p className="eyebrow">NO {selectedFilter.toUpperCase()} BOOKINGS</p>
          <h2>{selectedFilter === 'active' ? 'Your next plan starts with a good idea.' : `No ${selectedFilter} bookings to show.`}</h2>
          <p>{selectedFilter === 'active' ? 'Bookings made in this browser will appear here.' : 'Bookings will appear here when their status changes.'}</p>
          <a className="button button-dark" href="#/">Explore the marketplace</a>
        </div>
      )}
    </section>
  )
}
