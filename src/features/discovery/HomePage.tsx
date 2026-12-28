import { categories } from './categories.ts'
import { categoryPath } from '../../app/routing.ts'
import { getDemoListings } from '../../services/demoMarketplaceService.ts'
import { ListingCard } from './ListingCard.tsx'

export function HomePage() {
  const featuredListings = categories.flatMap((category) => getDemoListings(category.slug).slice(0, 1)).slice(0, 4)

  return (
    <>
      <section className="home-hero">
        <div className="home-hero-copy">
          <p className="eyebrow eyebrow-light">THE MARKETPLACE DEMO</p>
          <h1>Make room for <em>what’s next.</em></h1>
          <p className="home-hero-description">
            Find a flight, a table, a place to stay, or something good happening nearby.
          </p>
          <a className="button button-lime" href="#categories">Explore categories <span aria-hidden="true">↓</span></a>
          <div className="hero-note">
            <span className="hero-note-mark" aria-hidden="true">✦</span>
            <span>One place to discover and book experiences.</span>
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
            <p className="eyebrow">A LITTLE INSPIRATION</p>
            <h2>Good places to start</h2>
          </div>
          <p className="section-aside">Fictional sample listings for this demo.</p>
        </div>
        <div className="listing-grid">
          {featuredListings.map((listing) => (
            <ListingCard key={listing.id} listing={listing} returnTo="/" />
          ))}
        </div>
      </section>

      <section className="trust-strip" aria-label="Marketplace demo information">
        <div><span className="trust-icon">01</span><strong>Explore</strong><span>Browse seven categories</span></div>
        <div><span className="trust-icon">02</span><strong>Compare</strong><span>Review demo listing details</span></div>
        <div><span className="trust-icon">03</span><strong>Book</strong><span>Try a simulated checkout</span></div>
      </section>
    </>
  )
}
