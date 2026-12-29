import { useEffect, useState, type FormEvent } from 'react'
import { getDiscoveryPreferences, getForYouListings, saveDiscoveryPreferences } from '../../services/discoveryService.ts'
import { trackEvent } from '../../services/analytics.ts'
import type { CategorySlug, DiscoveryPreferences } from '../../types/marketplace.ts'
import { categories } from './categories.ts'
import { ListingCard } from './ListingCard.tsx'

const emptyPreferences: DiscoveryPreferences = { interests: [], location: '', maxPrice: null }

export function ForYouSection() {
  const [preferences, setPreferences] = useState(getDiscoveryPreferences)
  const [draft, setDraft] = useState(preferences)
  const [error, setError] = useState('')
  const [savedMessage, setSavedMessage] = useState('')
  const [, setSignalRevision] = useState(0)
  const recommendations = getForYouListings(preferences)
  const recommendationIds = recommendations.map((listing) => listing.id).join(',')

  useEffect(() => {
    const refreshRecommendations = () => setSignalRevision((current) => current + 1)
    window.addEventListener('marketplace-demo-signal-updated', refreshRecommendations)
    return () => window.removeEventListener('marketplace-demo-signal-updated', refreshRecommendations)
  }, [])

  useEffect(() => {
    if (recommendationIds) {
      trackEvent('recommendation_impression', { listingIds: recommendationIds })
    }
  }, [recommendationIds])

  function updatePreference<K extends keyof DiscoveryPreferences>(key: K, value: DiscoveryPreferences[K]) {
    setDraft((current) => ({ ...current, [key]: value }))
    setSavedMessage('')
  }

  function toggleInterest(interest: CategorySlug) {
    const interests = draft.interests.includes(interest)
      ? draft.interests.filter((entry) => entry !== interest)
      : [...draft.interests, interest]
    updatePreference('interests', interests)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSavedMessage('')
    try {
      saveDiscoveryPreferences(draft)
      setPreferences(draft)
      window.dispatchEvent(new Event('marketplace-discovery-preferences-updated'))
      setSavedMessage('Your local demo preferences are saved.')
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Preferences could not be saved.')
    }
  }

  function handleClearPreferences() {
    setError('')
    setSavedMessage('')
    try {
      saveDiscoveryPreferences(emptyPreferences)
      setPreferences(emptyPreferences)
      setDraft(emptyPreferences)
      window.dispatchEvent(new Event('marketplace-discovery-preferences-updated'))
      setSavedMessage('Your local demo preferences were cleared.')
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Preferences could not be cleared.')
    }
  }

  return (
    <section className="discovery-section for-you-section" id="for-you" aria-labelledby="for-you-heading">
      <div className="section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">AI DISCOVERY · FOR YOU</p>
            <h2 id="for-you-heading">A little more you in every idea.</h2>
          </div>
          <p className="section-aside">Cross-category picks, shaped by your demo preferences and activity.</p>
        </div>
        <div className="personalization-layout">
          <form className="preferences-panel" onSubmit={handleSubmit}>
            <div className="preferences-panel-heading">
              <span className="preferences-spark" aria-hidden="true">✦</span>
              <div><p className="eyebrow">TUNE YOUR DISCOVERY</p><h3>What feels like you?</h3></div>
            </div>
            <fieldset className="interest-options">
              <legend>Your interests</legend>
              <div>
                {categories.map((category) => (
                  <label className="interest-option" key={category.slug}>
                    <input
                      checked={draft.interests.includes(category.slug)}
                      onChange={() => toggleInterest(category.slug)}
                      type="checkbox"
                    />
                    <span>{category.name}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <label className="field preferences-field">
              <span>Location (optional)</span>
              <input
                autoComplete="address-level2"
                onChange={(event) => updatePreference('location', event.target.value)}
                placeholder="City or area"
                value={draft.location}
              />
            </label>
            <label className="field preferences-field">
              <span>Price ceiling (USD, optional)</span>
              <input
                min="0"
                onChange={(event) => updatePreference(
                  'maxPrice',
                  event.target.value === '' ? null : Number(event.target.value),
                )}
                placeholder="Any price"
                type="number"
                value={draft.maxPrice ?? ''}
              />
            </label>
            {error && <p className="form-error" role="alert">{error}</p>}
            {savedMessage && <p className="success-note" role="status">{savedMessage}</p>}
            <button className="button button-primary button-full" type="submit">Save my preferences</button>
            <button className="clear-preferences-button" onClick={handleClearPreferences} type="button">Clear my preferences</button>
            <p className="preference-privacy-note">Stored only in this browser. You can change or clear these preferences at any time.</p>
          </form>

          <div className="recommendation-content">
            <div className="recommendation-explainer">
              <span className="recommendation-signal" aria-hidden="true">✦</span>
              <p>
                <strong>Personalized demo discovery</strong>
                <span>Uses your selected interests, searches, saved listings, and activity. This is a transparent local ranking demo—not a connected AI model.</span>
              </p>
            </div>
            {recommendations.length > 0 ? (
              <>
                <div className="recommendation-mode">
                  <span>{preferences.interests.length > 0 || preferences.location || preferences.maxPrice !== null
                    ? 'Matched to your preferences'
                    : 'Curated starting points'}</span>
                  <span>{recommendations.length} demo picks</span>
                </div>
                <div className="listing-grid recommendation-grid">
                  {recommendations.map((listing) => (
                    <ListingCard key={listing.id} listing={listing} returnTo="/" trackingSource="for_you" />
                  ))}
                </div>
              </>
            ) : (
              <div className="discovery-empty">
                <strong>No matches for these preferences yet.</strong>
                <span>Try a different location or price ceiling, or clear a few interests.</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
