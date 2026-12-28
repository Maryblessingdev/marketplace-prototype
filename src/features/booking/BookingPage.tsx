import { useState, type FormEvent } from 'react'
import { navigateTo } from '../../app/routing.ts'
import { getDemoListing } from '../../services/demoMarketplaceService.ts'
import { createDemoBookingDraft, getDemoBookingDraft, updateDemoBookingDraft } from '../../services/demoTransactionService.ts'
import type { BookingDetails } from '../../types/marketplace.ts'
import { formatPrice } from '../discovery/ListingCard.tsx'
import { getCategory } from '../discovery/categories.ts'

interface BookingPageProps {
  listingId: string
  returnTo: string
  draftId?: string
}

const initialDetails: BookingDetails = {
  fullName: '',
  email: '',
  phone: '',
  specialRequests: '',
}

export function BookingPage({ listingId, returnTo, draftId }: BookingPageProps) {
  const listing = getDemoListing(listingId)
  const [details, setDetails] = useState(() => draftId ? getDemoBookingDraft(draftId)?.details ?? initialDetails : initialDetails)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const category = listing ? getCategory(listing.category) : undefined

  if (!listing) {
    return (
      <section className="message-panel">
        <p className="eyebrow">BOOKING UNAVAILABLE</p>
        <h1>We can’t find that demo listing.</h1>
        <button className="button button-dark" onClick={() => navigateTo('/')} type="button">Return to explore</button>
      </section>
    )
  }

  function updateDetail(name: keyof BookingDetails, value: string) {
    setDetails((current) => ({ ...current, [name]: value }))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    if (!details.fullName.trim()) {
      setError('Enter the lead guest or purchaser’s name.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email.trim())) {
      setError('Enter a valid email address for your demo confirmation.')
      return
    }

    setIsSubmitting(true)
    try {
      const draft = draftId
        ? updateDemoBookingDraft(draftId, details)
        : createDemoBookingDraft(listing.id, details)
      navigateTo(`/checkout/${draft.id}`)
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'The demo booking could not be saved.')
      setIsSubmitting(false)
    }
  }

  return (
    <section className="section form-page">
      <button className="text-button back-link dark-back-link" onClick={() => navigateTo(returnTo)} type="button">
        ← Back to listing
      </button>
      <div className="form-page-heading">
        <p className="eyebrow">DEMO BOOKING · {category?.name.toUpperCase()}</p>
        <h1>Who’s making the plan?</h1>
        <p>Enter lead contact details to continue to the simulated checkout.</p>
      </div>
      <div className="form-page-layout">
        <form className="booking-form panel" onSubmit={handleSubmit} noValidate>
          <div className="panel-heading">
            <span className="step-number">01</span>
            <div><h2>Lead contact</h2><p>Used only for this local demo transaction.</p></div>
          </div>
          <div className="field">
            <label htmlFor="fullName">Full name <span className="required-mark">*</span></label>
            <input
              autoComplete="name"
              id="fullName"
              name="fullName"
              onChange={(event) => updateDetail('fullName', event.target.value)}
              required
              value={details.fullName}
            />
          </div>
          <div className="field">
            <label htmlFor="email">Email address <span className="required-mark">*</span></label>
            <input
              autoComplete="email"
              id="email"
              name="email"
              onChange={(event) => updateDetail('email', event.target.value)}
              required
              type="email"
              value={details.email}
            />
          </div>
          <div className="field">
            <label htmlFor="phone">Phone number <span className="field-optional">Optional</span></label>
            <input
              autoComplete="tel"
              id="phone"
              name="phone"
              onChange={(event) => updateDetail('phone', event.target.value)}
              type="tel"
              value={details.phone}
            />
          </div>
          <div className="field">
            <label htmlFor="specialRequests">Notes for this demo booking <span className="field-optional">Optional</span></label>
            <textarea
              id="specialRequests"
              name="specialRequests"
              onChange={(event) => updateDetail('specialRequests', event.target.value)}
              rows={3}
              value={details.specialRequests}
            />
          </div>
          <p className="privacy-note">Demo contact details are stored in this browser only. Do not enter sensitive personal information.</p>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="button button-primary button-full" disabled={isSubmitting} type="submit">
            Continue to demo checkout <span aria-hidden="true">→</span>
          </button>
        </form>

        <aside className="booking-summary panel">
          <p className="eyebrow">YOUR SELECTION</p>
          <div className={`summary-icon tone-${category?.tone ?? 'green'}`} aria-hidden="true">{category?.icon}</div>
          <p className="summary-category">{category?.name}</p>
          <h2>{listing.title}</h2>
          <p className="summary-location">{listing.location}</p>
          <div className="summary-rule" />
          <div className="summary-total"><span>Demo total</span><strong>{formatPrice(listing.price, listing.currency)}</strong></div>
          <p className="summary-unit">{listing.priceUnit}</p>
          <p className="summary-disclaimer">Sample price only. The real provider, final amount, and booking requirements are not connected in this demo.</p>
        </aside>
      </div>
    </section>
  )
}
