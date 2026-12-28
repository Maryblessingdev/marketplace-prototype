import { getTrackedEvents } from '../../services/analytics.ts'

function countEvents(name: string): number {
  return getTrackedEvents().filter((event) => event.name === name).length
}

export function ProductInsightsPage() {
  const events = getTrackedEvents()
  const count = (name: string) => events.filter((event) => event.name === name).length
  const metrics = [
    { label: 'Searches', value: count('search_submitted'), icon: '⌕' },
    { label: 'Listing views', value: count('listing_opened'), icon: '◇' },
    { label: 'Recommendation clicks', value: count('recommendation_clicked'), icon: '✦' },
    { label: 'Demo booking starts', value: count('booking_started'), icon: '↗' },
  ]
  const categoryCounts = new Map<string, number>()
  for (const event of events) {
    const category = event.properties.category
    if (category) {
      categoryCounts.set(category, (categoryCounts.get(category) ?? 0) + 1)
    }
  }

  return (
    <section className="section account-page insights-page">
      <div className="account-page-heading">
        <p className="eyebrow">OPERATIONAL INSIGHTS · LOCAL DEMO</p>
        <h1>See what’s getting discovered.</h1>
        <p>These browser-local event counts are a product analytics preview, not production reporting.</p>
      </div>
      <div className="insight-metric-grid">
        {metrics.map((metric) => (
          <article className="insight-metric" key={metric.label}>
            <span className="insight-metric-icon" aria-hidden="true">{metric.icon}</span>
            <span className="insight-metric-value">{metric.value}</span>
            <span className="insight-metric-label">{metric.label}</span>
          </article>
        ))}
      </div>
      <div className="insights-detail-grid">
        <section className="panel insights-panel">
          <p className="eyebrow">ACTIVITY BY CATEGORY</p>
          <h2>Where interest is showing up</h2>
          {categoryCounts.size > 0 ? (
            <ul className="category-activity-list">
              {[...categoryCounts.entries()].sort((first, second) => second[1] - first[1]).map(([category, count]) => (
                <li key={category}><span>{category.replaceAll('-', ' ')}</span><strong>{count} events</strong></li>
              ))}
            </ul>
          ) : (
            <p className="insights-empty">Category activity will appear as you explore and search the demo.</p>
          )}
        </section>
        <section className="panel insights-panel">
          <p className="eyebrow">MEASUREMENT NOTE</p>
          <h2>Signals, not business outcomes.</h2>
          <p className="insights-empty">Events are stored in this browser and can be cleared with browser site data. Simulated payments are not counted as real revenue, completed supplier bookings, or verified conversion.</p>
          <span className="insights-event-count">{events.length} locally recorded events</span>
        </section>
      </div>
      <a className="button button-dark" href="#/bookings">Back to bookings</a>
    </section>
  )
}
