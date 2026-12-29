import { useState, type FormEvent } from 'react'
import { searchPath } from '../../app/routing.ts'
import { trackEvent } from '../../services/analytics.ts'
import { categories } from './categories.ts'
import type { CategorySlug } from '../../types/marketplace.ts'

export function UniversalSearchForm() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<CategorySlug | 'all'>('all')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmedQuery = query.trim()
    if (!trimmedQuery) {
      return
    }

    trackEvent('search_submitted', { category, query: trimmedQuery })
    window.location.hash = searchPath(category, { query: trimmedQuery }).slice(1)
  }

  return (
    <form className="universal-search" onSubmit={handleSubmit}>
      <label className="universal-search-query">
        <span className="sr-only">What are you looking for?</span>
        <span className="universal-search-icon" aria-hidden="true">⌕</span>
        <input
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Try “cocktail bar in Lagos”"
          value={query}
        />
      </label>
      <label className="universal-search-category">
        <span className="sr-only">Search category</span>
        <select
          onChange={(event) => setCategory(event.target.value as CategorySlug | 'all')}
          value={category}
        >
          <option value="all">All categories</option>
          {categories.map((entry) => <option key={entry.slug} value={entry.slug}>{entry.name}</option>)}
        </select>
      </label>
      <button className="button button-lime" type="submit">Find a good thing <span aria-hidden="true">→</span></button>
    </form>
  )
}
