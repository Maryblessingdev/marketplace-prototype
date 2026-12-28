import { useEffect } from 'react'
import { getCategory } from './categories.ts'
import { CategorySearchForm } from './CategorySearchForm.tsx'
import { getDemoListings } from '../../services/demoMarketplaceService.ts'
import { trackEvent } from '../../services/analytics.ts'
import type { CategorySlug, SearchValues } from '../../types/marketplace.ts'
import { ListingCard } from './ListingCard.tsx'

interface CategoryPageProps {
  categorySlug: CategorySlug
  initialValues?: SearchValues
}

export function CategoryPage({ categorySlug, initialValues }: CategoryPageProps) {
  const category = getCategory(categorySlug)
  const listings = getDemoListings(categorySlug)

  useEffect(() => {
    trackEvent('category_opened', { category: categorySlug })
  }, [categorySlug])

  if (!category) {
    return <section className="message-panel"><h1>Category not found</h1><a href="#/">Return to explore</a></section>
  }

  return (
    <>
      <section className={`category-hero tone-${category.tone}`}>
        <div className="category-hero-copy">
          <a className="back-link" href="#/">← All categories</a>
          <p className="eyebrow">EXPLORE {category.name.toUpperCase()}</p>
          <h1>{category.name}</h1>
          <p>{category.description}</p>
        </div>
        <span className="category-hero-icon" aria-hidden="true">{category.icon}</span>
      </section>

      <section className="search-panel" aria-labelledby="search-heading">
        <div className="search-panel-heading">
          <div>
            <p className="eyebrow">MAKE IT YOURS</p>
            <h2 id="search-heading">Find your {category.singular}</h2>
          </div>
          <span className="demo-pill">DEMO SEARCH</span>
        </div>
        <CategorySearchForm
          key={`${categorySlug}:${JSON.stringify(initialValues ?? {})}`}
          category={categorySlug}
          initialValues={initialValues}
        />
        <p className="form-disclaimer">Search uses fictional sample inventory and does not check live provider availability.</p>
      </section>

      <section className="section category-results">
        <div className="section-heading">
          <div>
            <p className="eyebrow">SAMPLE INVENTORY</p>
            <h2>Explore {category.name.toLowerCase()}</h2>
          </div>
          <span className="result-count">{listings.length} demo listings</span>
        </div>
        <div className="listing-grid">
          {listings.map((listing) => (
            <ListingCard key={listing.id} listing={listing} returnTo={`/category/${categorySlug}`} />
          ))}
        </div>
      </section>
    </>
  )
}
