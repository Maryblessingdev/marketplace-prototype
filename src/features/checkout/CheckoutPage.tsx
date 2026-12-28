import { useState, type FormEvent } from 'react'
import { navigateTo } from '../../app/routing.ts'
import { calculateDemoTotal, getDemoListing } from '../../services/demoMarketplaceService.ts'
import { formatPrice, formatSearchLabel } from '../../services/formatters.ts'
import { getDemoBookingDraft, processDemoPayment } from '../../services/demoTransactionService.ts'
import type { DemoPaymentResult } from '../../services/demoTransactionService.ts'
import { getCategory } from '../discovery/categories.ts'

interface CheckoutPageProps {
  draftId: string
  returnTo: string
}

export function CheckoutPage({ draftId, returnTo }: CheckoutPageProps) {
  const draft = getDemoBookingDraft(draftId)
  const listing = draft ? getDemoListing(draft.listingId) : undefined
  const category = listing ? getCategory(listing.category) : undefined
  const [outcome, setOutcome] = useState<'succeeded' | 'failed'>('succeeded')
  const [paymentResult, setPaymentResult] = useState<DemoPaymentResult | null>(null)
  const [error, setError] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)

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

  function handlePayment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setIsProcessing(true)
    try {
      const result = processDemoPayment(draftId, outcome)
      setPaymentResult(result)
      if (result.status === 'succeeded') {
        navigateTo(`/confirmation/${result.booking.id}`)
        return
      }
      setOutcome('succeeded')
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'The demo payment could not be recorded.')
    } finally {
      setIsProcessing(false)
    }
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
        <p>This simulates a payment response. No card details are requested and no money moves.</p>
      </div>
      <div className="form-page-layout">
        <form className="booking-form panel" onSubmit={handlePayment}>
          <div className="panel-heading">
            <span className="step-number">02</span>
            <div><h2>Demo payment gateway</h2><p>Choose a test outcome to exercise the checkout flow.</p></div>
          </div>
          <div className="demo-gateway">
            <div className="gateway-mark" aria-hidden="true">D</div>
            <div><strong>Marketplace demo gateway</strong><span>Test mode · No payment provider connected</span></div>
            <span className="demo-pill">SIMULATED</span>
          </div>
          <fieldset className="outcome-fieldset">
            <legend>Simulated gateway response</legend>
            <label className={`outcome-option ${outcome === 'succeeded' ? 'outcome-selected' : ''}`}>
              <input
                checked={outcome === 'succeeded'}
                name="paymentOutcome"
                onChange={() => setOutcome('succeeded')}
                type="radio"
                value="succeeded"
              />
              <span><strong>Successful payment</strong><small>Creates a demo payment reference and platform booking ID.</small></span>
            </label>
            <label className={`outcome-option ${outcome === 'failed' ? 'outcome-selected' : ''}`}>
              <input
                checked={outcome === 'failed'}
                name="paymentOutcome"
                onChange={() => setOutcome('failed')}
                type="radio"
                value="failed"
              />
              <span><strong>Failed payment</strong><small>Records a failed attempt and creates no booking ID.</small></span>
            </label>
          </fieldset>
          {error && <p className="form-error" role="alert">{error}</p>}
          {paymentResult?.status === 'failed' && (
            <div className="payment-failure" role="alert">
              <strong>Demo payment declined.</strong>
              <span>Reference: {paymentResult.paymentReference}. No booking ID was created. You can try the success scenario or leave checkout.</span>
            </div>
          )}
          <button className="button button-primary button-full" disabled={isProcessing} type="submit">
            {isProcessing ? 'Processing demo response…' : outcome === 'failed' ? 'Simulate failed payment' : 'Simulate successful payment'}
          </button>
          <p className="privacy-note">This is a local portfolio simulation—not a payment, escrow hold, refund, or supplier confirmation.</p>
        </form>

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
