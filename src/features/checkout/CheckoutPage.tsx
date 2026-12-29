import { navigateTo, paymentGatewayPath } from '../../app/routing.ts'
import { calculateDemoTotal, getDemoListing } from '../../services/demoMarketplaceService.ts'
import { formatPrice, formatSearchLabel } from '../../services/formatters.ts'
import { getDemoBookingDraft } from '../../services/demoTransactionService.ts'
import { getCategory } from '../discovery/categories.ts'

interface CheckoutPageProps {
  draftId: string
  returnTo: string
}

export function CheckoutPage({ draftId, returnTo }: CheckoutPageProps) {
  const draft = getDemoBookingDraft(draftId)
  const listing = draft ? getDemoListing(draft.listingId) : undefined
  const category = listing ? getCategory(listing.category) : undefined

  if (!draft || !listing) {
    return (
      <section className="message-panel">
        <p className="eyebrow">CHECKOUT NOT FOUND</p>
        <h1>This demo checkout is no longer available.</h1>
        <p>Return to a listing to start a new demo booking.</p>
        <a className="button button-dark" href="#/">Return to explore</a>
      </section>
    )
  }

  return (
    <section className="section form-page checkout-page">
      <button
        className="text-button back-link dark-back-link"
        onClick={() => {
          const params = new URLSearchParams({ draft: draft.id, from: returnTo })
          navigateTo(`/booking/${listing.id}?${params.toString()}`)
        }}
        type="button"
      >
        ← Back to contact details
      </button>
      <div className="form-page-heading">
        <p className="eyebrow">DEMO CHECKOUT · STEP 02</p>
        <h1>Review before you pay</h1>
        <p>Check your booking, then continue to the hosted payment simulation to choose a method.</p>
      </div>
      <div className="form-page-layout">
        <section className="booking-form panel checkout-payment-card">
          <div className="panel-heading">
            <span className="step-number">02</span>
            <div><h2>Payment</h2><p>Choose your payment method on the next step.</p></div>
          </div>
          <div className="demo-gateway">
            <div className="gateway-mark" aria-hidden="true">M</div>
            <div><strong>Marketplace Pay</strong><span>Hosted checkout simulation</span></div>
            <span className="demo-pill">DEMO</span>
          </div>
          <div className="checkout-security-note">
            <span aria-hidden="true">◇</span>
            <p>No payment details are collected. This local demo will not charge you or move funds.</p>
          </div>
          <button
            className="button button-primary button-full"
            onClick={() => navigateTo(paymentGatewayPath(draftId, returnTo))}
            type="button"
          >
            Continue to secure payment <span aria-hidden="true">→</span>
          </button>
        </section>

        <aside className="booking-summary panel">
          <p className="eyebrow">BOOKING SUMMARY</p>
          <div className={`summary-icon tone-${category?.tone ?? 'green'}`} aria-hidden="true">{category?.icon}</div>
          <p className="summary-category">{category?.name}</p>
          <h2>{listing.title}</h2>
          <p className="summary-location">{listing.location}</p>
          <div className="summary-rule" />
          <div className="summary-contact"><span>Lead contact</span><strong>{draft.details.fullName}</strong><small>{draft.details.email}</small></div>
          {Object.entries(draft.searchDetails).length > 0 && (
            <>
              <div className="summary-rule" />
              <div className="booking-search-details">
                <p className="eyebrow">SEARCH DETAILS</p>
                {Object.entries(draft.searchDetails).map(([name, value]) => (
                  <div key={name}><span>{formatSearchLabel(name)}</span><strong>{value}</strong></div>
                ))}
              </div>
            </>
          )}
          <div className="summary-rule" />
          <div className="summary-total"><span>Demo total</span><strong>{formatPrice(calculateDemoTotal(listing, draft.searchDetails), listing.currency)}</strong></div>
          <p className="summary-disclaimer">Sample estimate only; taxes, provider fees, and live availability are not connected.</p>
        </aside>
      </div>
    </section>
  )
}
