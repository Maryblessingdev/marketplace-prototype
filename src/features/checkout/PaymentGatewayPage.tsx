import { useState } from 'react'
import { checkoutPath, navigateTo } from '../../app/routing.ts'
import { calculateDemoTotal, getDemoListing } from '../../services/demoMarketplaceService.ts'
import { formatPrice, formatSearchLabel } from '../../services/formatters.ts'
import { getDemoBookingDraft, processDemoPayment } from '../../services/demoTransactionService.ts'
import type { DemoPaymentMethod } from '../../types/marketplace.ts'
import { getCategory } from '../discovery/categories.ts'

interface PaymentGatewayPageProps {
  draftId: string
  returnTo: string
}

const paymentMethods: { id: DemoPaymentMethod; label: string; icon: string }[] = [
  { id: 'card', label: 'Card', icon: '▰' },
  { id: 'bank-transfer', label: 'Bank transfer', icon: '⇄' },
  { id: 'mobile-money', label: 'Mobile money', icon: '◉' },
  { id: 'ussd', label: 'USSD', icon: '#' },
]

function getPaymentInstructions(method: DemoPaymentMethod): string {
  switch (method) {
    case 'card':
      return 'A live provider would securely collect your card details. This demo does not ask for card numbers or security codes.'
    case 'bank-transfer':
      return 'A live provider would show transfer instructions and confirm the payment. This demo simulates that confirmation.'
    case 'mobile-money':
      return 'A live provider would send an approval prompt to your mobile wallet. This demo does not request your phone or PIN.'
    case 'ussd':
      return 'A live provider would display a bank-specific USSD code. This demo simulates the payment response.'
  }
}

export function PaymentGatewayPage({ draftId, returnTo }: PaymentGatewayPageProps) {
  const draft = getDemoBookingDraft(draftId)
  const listing = draft ? getDemoListing(draft.listingId) : undefined
  const category = listing ? getCategory(listing.category) : undefined
  const [selectedMethod, setSelectedMethod] = useState<DemoPaymentMethod>('card')
  const [failureReference, setFailureReference] = useState('')
  const [error, setError] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)

  if (!draft || !listing) {
    return (
      <section className="message-panel">
        <p className="eyebrow">PAYMENT SESSION NOT FOUND</p>
        <h1>This demo payment session is no longer available.</h1>
        <a className="button button-dark" href="#/">Return to explore</a>
      </section>
    )
  }

  const total = calculateDemoTotal(listing, draft.searchDetails)
  const formattedTotal = formatPrice(total, listing.currency)

  async function handlePayment(outcome: 'succeeded' | 'failed') {
    if (isProcessing) {
      return
    }

    setError('')
    setIsProcessing(true)
    await new Promise((resolve) => window.setTimeout(resolve, 650))
    try {
      const result = processDemoPayment(draftId, outcome, selectedMethod)
      if (result.status === 'succeeded') {
        navigateTo(`/confirmation/${result.booking.id}`)
        return
      }
      setFailureReference(result.paymentReference)
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'The demo payment could not be recorded.')
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <section className="section form-page payment-gateway-page">
      <button
        className="text-button back-link dark-back-link"
        onClick={() => navigateTo(checkoutPath(draftId, returnTo))}
        type="button"
      >
        ← Back to order summary
      </button>

      <div className="gateway-brand-bar">
        <div className="gateway-brand">
          <span className="gateway-brand-mark" aria-hidden="true">M</span>
          <span><strong>Marketplace Pay</strong><small>Hosted checkout simulation</small></span>
        </div>
        <span className="gateway-secure-label"><span aria-hidden="true">◇</span> Secure demo session</span>
      </div>

      <div className="form-page-heading">
        <p className="eyebrow">PAYMENT · STEP 03</p>
        <h1>Choose how to pay</h1>
        <p>Select a method to continue this simulated gateway checkout.</p>
      </div>

      <div className="form-page-layout">
        <section className="booking-form panel gateway-payment-panel">
          <fieldset className="gateway-methods">
            <legend>Payment method</legend>
            <div className="gateway-method-grid">
              {paymentMethods.map((method) => (
                <label
                  className={`gateway-method-option ${selectedMethod === method.id ? 'gateway-method-selected' : ''}`}
                  key={method.id}
                >
                  <input
                    checked={selectedMethod === method.id}
                    name="paymentMethod"
                    onChange={() => { setSelectedMethod(method.id); setFailureReference('') }}
                    type="radio"
                    value={method.id}
                  />
                  <span className="gateway-method-icon" aria-hidden="true">{method.icon}</span>
                  <strong>{method.label}</strong>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="gateway-method-instructions">
            <strong>{paymentMethods.find((method) => method.id === selectedMethod)?.label} checkout</strong>
            <p>{getPaymentInstructions(selectedMethod)}</p>
          </div>

          {error && <p className="form-error" role="alert">{error}</p>}
          {failureReference && (
            <div className="payment-failure" role="alert">
              <strong>Payment was declined in the demo.</strong>
              <span>Reference: {failureReference}. No booking ID was created. You can try again with any payment method.</span>
            </div>
          )}

          <button
            className="button button-primary button-full"
            disabled={isProcessing}
            onClick={() => { void handlePayment('succeeded') }}
            type="button"
          >
            {isProcessing ? 'Processing payment…' : `Pay ${formattedTotal}`}
          </button>

          <details className="gateway-test-controls">
            <summary>Test a declined payment</summary>
            <p>Use this sandbox response to see how a declined attempt is handled. No booking will be created.</p>
            <button
              className="text-button"
              disabled={isProcessing}
              onClick={() => { void handlePayment('failed') }}
              type="button"
            >
              Simulate declined payment
            </button>
          </details>

          <p className="gateway-disclaimer">
            Demo only: this is not Flutterwave or another live payment provider. No credentials are collected and no money moves.
          </p>
        </section>

        <aside className="booking-summary panel gateway-order-summary">
          <p className="eyebrow">ORDER SUMMARY</p>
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
                <p className="eyebrow">BOOKING DETAILS</p>
                {Object.entries(draft.searchDetails).map(([name, value]) => (
                  <div key={name}><span>{formatSearchLabel(name)}</span><strong>{value}</strong></div>
                ))}
              </div>
            </>
          )}
          <div className="summary-rule" />
          <div className="summary-total"><span>Total</span><strong>{formattedTotal}</strong></div>
        </aside>
      </div>
    </section>
  )
}
