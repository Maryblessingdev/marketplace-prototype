import { categories } from '../features/discovery/categories.ts'
import { BookingPage } from '../features/booking/BookingPage.tsx'
import { BookingConfirmationPage } from '../features/booking/BookingConfirmationPage.tsx'
import { BookingDashboardPage } from '../features/booking/BookingDashboardPage.tsx'
import { CheckoutPage } from '../features/checkout/CheckoutPage.tsx'
import { PaymentGatewayPage } from '../features/checkout/PaymentGatewayPage.tsx'
import { CategoryPage } from '../features/discovery/CategoryPage.tsx'
import { HomePage } from '../features/discovery/HomePage.tsx'
import { ListingDetailsPage } from '../features/discovery/ListingDetailsPage.tsx'
import { SavedListingsPage } from '../features/discovery/SavedListingsPage.tsx'
import { SearchResultsPage } from '../features/discovery/SearchResultsPage.tsx'
import { navigateTo, type AppRoute } from './routing.ts'
import { useRoute } from './useRoute.ts'

function RouteContent({ route }: { route: AppRoute }) {
  switch (route.type) {
    case 'home':
      return <HomePage />
    case 'category':
      return <CategoryPage categorySlug={route.category} initialValues={route.values} />
    case 'search':
      return <SearchResultsPage categorySlug={route.category} values={route.values} />
    case 'saved':
      return <SavedListingsPage />
    case 'bookings':
      return <BookingDashboardPage />
    case 'listing':
      return <ListingDetailsPage listingId={route.listingId} returnTo={route.returnTo} />
    case 'booking':
      return <BookingPage listingId={route.listingId} returnTo={route.returnTo} draftId={route.draftId} />
    case 'checkout':
      return <CheckoutPage draftId={route.draftId} returnTo={route.returnTo} />
    case 'gateway':
      return <PaymentGatewayPage draftId={route.draftId} returnTo={route.returnTo} />
    case 'confirmation':
      return <BookingConfirmationPage bookingId={route.bookingId} />
    case 'not-found':
      return (
        <section className="message-panel">
          <p className="eyebrow">PAGE NOT FOUND</p>
          <h1>That page isn’t part of this demo.</h1>
          <button className="button button-dark" onClick={() => navigateTo('/')} type="button">Return to explore</button>
        </section>
      )
  }
}

function App() {
  const route = useRoute()

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <div className="demo-banner">
        <span className="demo-banner-dot" aria-hidden="true" />
        Portfolio demo · Fictional sample inventory · No live bookings or payments
      </div>
      <header className="site-header">
        <a className="brand" href="#/" aria-label="Marketplace home">
          <span className="brand-mark" aria-hidden="true">m</span>
          <span>marketplace<span className="brand-period">.</span></span>
        </a>
        <nav className="primary-nav" aria-label="Marketplace categories">
          <a className="nav-home" href="#/">Explore</a>
          {categories.map((category) => (
            <a href={`#/category/${category.slug}`} key={category.slug}>{category.name}</a>
          ))}
        </nav>
        <div className="header-actions">
          <a className="header-action-link" href="#/saved">Saved</a>
          <a className="header-action-link" href="#/bookings">Bookings</a>
          <button className="header-demo-button" onClick={() => navigateTo('/')} type="button">
          <span className="header-demo-dot" aria-hidden="true" /> DEMO MODE
          </button>
        </div>
      </header>

      <main id="main-content">
        <RouteContent key={JSON.stringify(route)} route={route} />
      </main>

      <footer className="site-footer">
        <a className="brand brand-footer" href="#/">
          <span className="brand-mark" aria-hidden="true">m</span>
          <span>marketplace<span className="brand-period">.</span></span>
        </a>
        <p>A portfolio prototype for discovering and booking experiences.</p>
        <span className="footer-demo-label">DEMO ONLY · NO REAL TRANSACTIONS</span>
      </footer>
    </div>
  )
}

export default App
