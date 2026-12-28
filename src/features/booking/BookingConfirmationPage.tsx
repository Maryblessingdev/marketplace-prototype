import { getDemoBooking, getDemoBookingDraft } from '../../services/demoTransactionService.ts'
import { getDemoListing } from '../../services/demoMarketplaceService.ts'
import { formatPrice, formatSearchLabel } from '../../services/formatters.ts'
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
      <h1>Payment recorded.<br /><em>Your plan is in motion.</em></h1>
      <p className="confirmation-intro">
        This is a successful payment simulation. No money was collected or held, and the supplier is not connected.
      </p>

      <div className="confirmation-card">
        <div className={`confirmation-banner tone-${category?.tone ?? 'green'}`}>
          <span className="confirmation-category-icon" aria-hidden="true">{category?.icon}</span>
          <div><p className="eyebrow">DEMO BOOKING · {category?.name.toUpperCase()}</p><h2>{listing.title}</h2><span>{listing.location}</span></div>
        </div>
        <div className="confirmation-references">
          <div><span>Platform booking ID</span><strong>{booking.id}</strong></div>
          <div><span>Payment reference</span><strong>{booking.paymentReference}</strong></div>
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
        <div className="fulfillment-status">
          <span className="status-dot" aria-hidden="true" />
          <div>
            <strong>Supplier fulfillment is pending</strong>
            <p>In the real service, the platform booking ID would be sent to the supplier dashboard for confirmation and fulfillment, such as ticketing or room assignment. That integration is not connected here.</p>
          </div>
        </div>
        <div className="escrow-status">
          <span aria-hidden="true">◇</span>
          <p><strong>Demo escrow status: held.</strong> This state is simulated; no money moved. You can record a cancellation and refund request for this unfulfilled demo booking in the booking dashboard.</p>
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
