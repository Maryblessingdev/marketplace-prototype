import { useMemo, useState } from 'react'
import { categoryPath } from '../../app/routing.ts'
import { searchDemoListings } from '../../services/demoMarketplaceService.ts'
import type { CategorySlug, SearchValues } from '../../types/marketplace.ts'
import { ListingCard } from './ListingCard.tsx'
import { categories, getCategory } from './categories.ts'

interface SearchResultsPageProps {
  categorySlug: CategorySlug | 'all'
  values: SearchValues
}

export function SearchResultsPage({ categorySlug, values }: SearchResultsPageProps) {
  const category = categorySlug === 'all' ? undefined : getCategory(categorySlug)
  const results = useMemo(
    () => searchDemoListings(categorySlug === 'all' ? undefined : categorySlug, values),
    [categorySlug, values],
  )
  const [sortOrder, setSortOrder] = useState('recommended')
  const [maxPrice, setMaxPrice] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<CategorySlug | 'all'>('all')

  if (categorySlug !== 'all' && !category) {
    return <section className="message-panel"><h1>Category not found</h1><a href="#/">Return to explore</a></section>
  }

  const filteredResults = results
    .filter((listing) => selectedCategory === 'all' || listing.category === selectedCategory)
    .filter((listing) => !maxPrice || listing.price <= Number(maxPrice))
    .slice()
    .sort((first, second) => {
      if (sortOrder === 'price-low') return first.price - second.price
      if (sortOrder === 'price-high') return second.price - first.price
      if (sortOrder === 'date-soonest') return (first.eventDate ?? '').localeCompare(second.eventDate ?? '')
      return 0
    })

  const selectedSearch = Object.entries(values).filter(([, value]) => value)
  const returnTo = window.location.hash.slice(1)
  const editSearchPath = categorySlug === 'all' ? '#/' : categoryPath(categorySlug, values)

  return (
    <section className="section results-page">
      <a className="back-link dark-back-link" href={editSearchPath}>← Edit your search</a>
      <div className="results-heading">
        <div>
          <p className="eyebrow">DEMO SEARCH RESULTS · {category?.name.toUpperCase() ?? 'ALL CATEGORIES'}</p>
          <h1>{filteredResults.length} {filteredResults.length === 1 ? 'option' : 'options'} to explore</h1>
          <p className="results-subtitle">These fictional listings are examples only—not live inventory or confirmed availability.</p>
        </div>
        <div className="results-tools">
          {categorySlug === 'all' && (
            <label className="compact-field">
              <span>Category</span>
              <select value={selectedCategory} onChange={(event) => setSelectedCategory(event.target.value as CategorySlug | 'all')}>
                <option value="all">All categories</option>
                {categories.map((entry) => <option key={entry.slug} value={entry.slug}>{entry.name}</option>)}
              </select>
            </label>
          )}
          <label className="compact-field">
            <span>Sort by</span>
            <select value={sortOrder} onChange={(event) => setSortOrder(event.target.value)}>
              <option value="recommended">Recommended</option>
              <option value="price-low">Price: low to high</option>
              <option value="price-high">Price: high to low</option>
              <option value="date-soonest">Date: soonest</option>
            </select>
          </label>
          <label className="compact-field">
            <span>Max price (USD)</span>
            <input
              type="number"
              min="0"
              value={maxPrice}
              onChange={(event) => setMaxPrice(event.target.value)}
              placeholder="Any"
            />
          </label>
        </div>
      </div>

      {selectedSearch.length > 0 && (
        <div className="search-summary" aria-label="Your search criteria">
          {selectedSearch.map(([name, value]) => (
            <span className="search-chip" key={name}>{name.replace(/[A-Z]/g, (letter) => ` ${letter.toLowerCase()}`)}: {value}</span>
          ))}
        </div>
      )}

      {filteredResults.length > 0 ? (
        <div className="listing-grid results-grid">
          {filteredResults.map((listing) => (
            <ListingCard key={listing.id} listing={listing} returnTo={returnTo} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <span className="empty-state-icon" aria-hidden="true">⌕</span>
          <p className="eyebrow">NO MATCHES THIS TIME</p>
          <h2>Try a different search</h2>
          <p>Adjust your search details or price filter. The demo only includes a small set of sample listings.</p>
          <a className="button button-dark" href={categorySlug === 'all' ? '#/' : categoryPath(categorySlug)}>Change search</a>
        </div>
      )}
    </section>
  )
}
