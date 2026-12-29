import { getDemoBooking, getDemoBookingDraft } from '../../services/demoTransactionService.ts'
import { getDemoListing } from '../../services/demoMarketplaceService.ts'
import { formatPaymentMethod, formatPrice, formatSearchLabel } from '../../services/formatters.ts'
import { navigateTo } from '../../app/routing.ts'
import { getCategory } from '../discovery/categories.ts'

interface BookingConfirmationPageProps {
  bookingId: string
}

export function BookingConfirmationPage({ bookingId }: BookingConfirmationPageProps) {
  const booking = getDemoBooking(bookingId)
  const listing = booking ? getDemoListing(booking.listingId) : undefined
  const draft = booking ? getDemoBookingDraft(booking.draftId) : undefined
  const category = listing ? getCategory(listing.category) : undefined
  const isCancelled = booking?.status === 'cancelled'
  const isRefunded = booking?.status === 'refunded'

  if (!booking || !listing || !draft) {
    return (
      <section className="message-panel">
        <p className="eyebrow">CONFIRMATION NOT FOUND</p>
        <h1>We couldn’t find that demo booking.</h1>
        <a className="button button-dark" href="#/">Return to explore</a>
      </section>
    )
  }

  return (
    <section className="section confirmation-page">
      <div className="confirmation-check" aria-hidden="true">✓</div>
      <p className="eyebrow">DEMO PURCHASE CONFIRMATION</p>
      <h1>
        {isRefunded ? <>Refund recorded.<br /><em>Your booking is closed.</em></>
          : isCancelled ? <>Booking cancelled.<br /><em>Refund is pending.</em></>
            : <>Payment recorded.<br /><em>Your plan is in motion.</em></>}
      </h1>
      <p className="confirmation-intro">
        Booking details and payment references for this demo. No real payment was processed.
      </p>

      <div className="confirmation-card">
        <div className={`confirmation-banner tone-${category?.tone ?? 'green'}`}>
          <span className="confirmation-category-icon" aria-hidden="true">{category?.icon}</span>
          <div><p className="eyebrow">DEMO BOOKING · {category?.name.toUpperCase()}</p><h2>{listing.title}</h2><span>{listing.location}</span></div>
        </div>
        <div className="confirmation-references">
          <div><span>Platform booking ID</span><strong>{booking.id}</strong></div>
          <div><span>Payment reference</span><strong>{booking.paymentReference}</strong></div>
          {booking.paymentMethod && <div><span>Payment method</span><strong>{formatPaymentMethod(booking.paymentMethod)}</strong></div>}
          <div><span>Lead contact</span><strong>{draft.details.fullName}</strong></div>
          <div><span>Confirmation email</span><strong>{booking.customerEmail}</strong></div>
          <div><span>Demo total</span><strong>{formatPrice(booking.amount, booking.currency)}</strong></div>
        </div>
        {Object.entries(booking.searchDetails).length > 0 && (
          <div className="confirmation-search">
            <p className="eyebrow">BOOKING SEARCH DETAILS</p>
            <div>
              {Object.entries(booking.searchDetails).map(([name, value]) => (
                <span key={name}><strong>{formatSearchLabel(name)}:</strong> {value}</span>
              ))}
            </div>
          </div>
        )}
        <div className={`booking-state-panel ${isCancelled || isRefunded ? 'booking-state-complete' : ''}`}>
          <span className={`booking-state-dot ${isCancelled || isRefunded ? 'booking-state-dot-complete' : ''}`} aria-hidden="true" />
          <div>
            <strong>{isRefunded ? 'Refunded' : isCancelled ? 'Cancelled · refund pending' : 'Active booking'}</strong>
            <p>{isRefunded
              ? 'Refund completion has been recorded for this demo booking.'
              : isCancelled
                ? 'The booking was cancelled immediately. The refund remains pending until refund completion is recorded.'
                : 'Your booking is active and saved in your bookings.'}</p>
          </div>
        </div>
      </div>

      <div className="notification-note">
        <span aria-hidden="true">✉</span>
        <p><strong>Confirmation shown in-app.</strong> Email and push notifications are not sent in this local demo.</p>
      </div>
      <a className="button button-outline confirmation-dashboard-link" href="#/bookings">Open booking dashboard</a>
      <button className="button button-dark" onClick={() => navigateTo('/')} type="button">Back to the marketplace</button>
    </section>
  )
}
