import { categories } from './categories.ts'
import { categoryPath } from '../../app/routing.ts'
import { getDemoListings } from '../../services/demoMarketplaceService.ts'
import { ListingCard } from './ListingCard.tsx'
import { ForYouSection } from './ForYouSection.tsx'
import { UniversalSearchForm } from './UniversalSearchForm.tsx'
import { WeekendSection } from './WeekendSection.tsx'

export function HomePage() {
  const featuredListings = categories.flatMap((category) => getDemoListings(category.slug).slice(0, 1))

  return (
    <>
      <section className="home-hero">
        <div className="home-hero-copy">
          <p className="eyebrow eyebrow-light">GOOD THINGS, ALL IN ONE PLACE</p>
          <h1>Find your next <em>out-of-office</em> moment.</h1>
          <p className="home-hero-description">
            Flights, stays, food, and things to do—discover a plan that feels like yours.
          </p>
          <UniversalSearchForm />
          <div className="hero-quick-links" aria-label="Popular starting points">
            <span>Start with</span>
            <a href={categoryPath('events')}>Events</a>
            <a href={categoryPath('hotels')}>Stays</a>
            <a href="#this-weekend">This weekend</a>
          </div>
          <div className="hero-note">
            <span className="hero-note-mark" aria-hidden="true">✦</span>
            <span>One marketplace, seven ways to make a plan.</span>
          </div>
        </div>
        <div className="home-hero-art" aria-hidden="true">
          <div className="hero-orbit hero-orbit-one" />
          <div className="hero-orbit hero-orbit-two" />
          <div className="hero-sun">✦</div>
          <div className="hero-ticket">
            <span>YOUR NEXT<br />GOOD THING</span>
            <span className="ticket-stamp">GO<br />ANYWHERE</span>
          </div>
          <div className="hero-floating-card hero-floating-top">
            <span className="mini-icon">✈</span>
            <span><strong>New places</strong><small>One search away</small></span>
          </div>
          <div className="hero-floating-card hero-floating-bottom">
            <span className="mini-icon">◉</span>
            <span><strong>Good company</strong><small>Already on the list</small></span>
          </div>
        </div>
      </section>

      <ForYouSection />
      <WeekendSection />

      <section className="section category-section" id="categories">
        <div className="section-heading">
          <div>
            <p className="eyebrow">START SOMEWHERE</p>
            <h2>What are you in the mood for?</h2>
          </div>
          <p className="section-aside">Seven ways to make a plan.</p>
        </div>
        <div className="category-grid">
          {categories.map((category, index) => (
            <a className={`category-tile tone-${category.tone}`} href={categoryPath(category.slug)} key={category.slug}>
              <span className="category-number">0{index + 1}</span>
              <span className="category-icon" aria-hidden="true">{category.icon}</span>
              <span className="category-tile-title">{category.name}</span>
              <span className="category-tile-description">{category.description}</span>
              <span className="category-arrow" aria-hidden="true">↗</span>
            </a>
          ))}
        </div>
      </section>

      <section className="section featured-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">CURATED FOR YOUR NEXT YES</p>
            <h2>Seven categories. So many directions.</h2>
          </div>
          <p className="section-aside">A sample pick from every category.</p>
        </div>
        <div className="listing-grid">
          {featuredListings.map((listing) => (
            <ListingCard key={listing.id} listing={listing} returnTo="/" />
          ))}
        </div>
      </section>

      <section className="trust-strip" aria-label="Marketplace demo information">
        <div><span className="trust-icon">01</span><strong>Personalize</strong><span>Choose what matters to you</span></div>
        <div><span className="trust-icon">02</span><strong>Discover</strong><span>Explore picks across categories</span></div>
        <div><span className="trust-icon">03</span><strong>Make a plan</strong><span>Review demo details and checkout</span></div>
      </section>
    </>
  )
}
