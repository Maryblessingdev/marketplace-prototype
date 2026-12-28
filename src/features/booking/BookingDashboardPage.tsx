import { useEffect, useState } from 'react'
import { getDemoBookings, requestDemoCancellationRefund } from '../../services/demoTransactionService.ts'
import { getDemoListing } from '../../services/demoMarketplaceService.ts'
import { trackEvent } from '../../services/analytics.ts'
import { formatPrice } from '../../services/formatters.ts'
import { getCategory } from '../discovery/categories.ts'
import type { DemoBooking } from '../../types/marketplace.ts'

function formatBookingDate(value: string): string {
  return new Intl.DateTimeFormat('en', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}

export function BookingDashboardPage() {
  const [bookings, setBookings] = useState(getDemoBookings)
  const [error, setError] = useState('')

  useEffect(() => {
    trackEvent('booking_dashboard_opened', { bookingCount: String(bookings.length) })
  }, [bookings.length])

  function handleCancellationRequest(bookingId: string) {
    setError('')
    try {
      requestDemoCancellationRefund(bookingId)
      setBookings(getDemoBookings())
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'The request could not be recorded.')
    }
  }

  return (
    <section className="section account-page">
      <div className="account-page-heading account-heading-with-action">
        <div>
          <p className="eyebrow">BOOKING DASHBOARD · LOCAL DEMO</p>
          <h1>Your plans, in one place.</h1>
          <p>Local demo records only. These are not live supplier reservations or payment transactions.</p>
        </div>
        <a className="button button-primary" href="#/insights">View product insights <span aria-hidden="true">↗</span></a>
      </div>

      <div className="dashboard-status-strip">
        <span aria-hidden="true">ⓘ</span>
        <p>Booking history is stored in this browser. All demo payments are simulations; no funds are held or refunded.</p>
      </div>

      {error && <p className="form-error dashboard-error" role="alert">{error}</p>}
      {bookings.length > 0 ? (
        <div className="booking-list">
          {bookings.map((booking) => {
            const listing = getDemoListing(booking.listingId)
            const category = listing ? getCategory(listing.category) : undefined
            if (!listing) {
              return <article className="booking-record" key={booking.id}><p>Listing details are unavailable for booking {booking.id}.</p></article>
            }

            return (
              <article className="booking-record" key={booking.id}>
                <div className={`booking-record-icon tone-${category?.tone ?? 'green'}`} aria-hidden="true">{category?.icon ?? '◇'}</div>
                <div className="booking-record-main">
                  <div className="booking-record-heading">
                    <div>
                      <p className="eyebrow">{category?.name.toUpperCase()} · {listing.location}</p>
                      <h2>{listing.title}</h2>
                    </div>
                    <span className="booking-status status-awaiting">Awaiting supplier</span>
                  </div>
                  <p className="booking-record-date">Created {formatBookingDate(booking.createdAt)}</p>
                  <div className="booking-record-meta">
                    <span><small>Platform booking ID</small><strong>{booking.id}</strong></span>
                    <span><small>Payment reference</small><strong>{booking.paymentReference}</strong></span>
                    <span><small>Payment status</small><strong>Simulated success</strong></span>
                    <span><small>Demo total</small><strong>{formatPrice(booking.amount, booking.currency)}</strong></span>
                  </div>
                  {booking.cancellationRefundRequest ? (
                    <div className="refund-request-status" role="status">
                      <strong>Cancellation & refund request recorded</strong>
                      <span>Request reference {booking.cancellationRefundRequest.reference} · {formatBookingDate(booking.cancellationRefundRequest.requestedAt)}</span>
                      <small>No cancellation or refund is processed by this demo.</small>
                    </div>
                  ) : booking.fulfillmentStatus === 'awaiting-supplier' ? (
                    <button
                      className="button button-outline request-refund-button"
                      onClick={() => handleCancellationRequest(booking.id)}
                      type="button"
                    >
                      Request cancellation & refund
                    </button>
                  ) : (
                    <p className="booking-fulfilled-note">This booking is no longer marked as awaiting supplier fulfillment.</p>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      ) : (
        <div className="empty-state account-empty">
          <span className="empty-state-icon" aria-hidden="true">◇</span>
          <p className="eyebrow">NO BOOKINGS IN THIS BROWSER</p>
          <h2>Your next plan starts with a good idea.</h2>
          <p>Bookings completed in this browser will appear here. This demo does not use accounts or sync across devices.</p>
          <a className="button button-dark" href="#/">Explore the marketplace</a>
        </div>
      )}
    </section>
  )
}
