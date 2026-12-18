'use client'

import React, { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { cn } from '@/lib/utils/cn'
import type { Database } from '@/types/database'

type Category = Database['public']['Tables']['categories']['Row']
type Collection = Database['public']['Tables']['collections']['Row']

interface ShopFiltersProps {
  categories: Category[]
  collections?: Collection[]
  currentCategory?: string
  currentCollection?: string
  currentSort?: string
  currentQuery?: string
  currentInStock?: boolean
}

const SORT_OPTIONS = [
  { label: 'Featured', value: 'featured' },
  { label: 'Newest', value: '' },
  { label: 'Price: Low to High', value: 'price_asc' },
  { label: 'Price: High to Low', value: 'price_desc' },
  { label: 'Name A–Z', value: 'name_asc' },
]

export function ShopFilters({
  categories,
  collections = [],
  currentCategory,
  currentCollection,
  currentSort,
  currentQuery = '',
  currentInStock = false,
}: ShopFiltersProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [searchInput, setSearchInput] = useState(currentQuery)

  function update(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString())
    if (value) {
      params.set(key, value)
    } else {
      params.delete(key)
    }
    params.delete('page')
    const qs = params.toString()
    router.push(qs ? `/shop?${qs}` : '/shop')
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault()
    update('q', searchInput.trim())
  }

  function clearAll() {
    setSearchInput('')
    router.push('/shop')
  }

  const hasActiveFilters = Boolean(
    currentCategory || currentCollection || currentSort || currentQuery || currentInStock
  )

  return (
    <aside className="flex flex-col gap-8 lg:w-56 flex-shrink-0">
      {/* Search */}
      <div>
        <h3 className="mb-3 font-ui text-[11px] font-medium uppercase tracking-[0.18em] text-solen-charcoal">
          Search
        </h3>
        <form onSubmit={handleSearchSubmit} className="flex items-center border-b border-solen-stone/60 pb-1.5">
          <label htmlFor="shop-search-input" className="sr-only">
            Search products
          </label>
          <input
            id="shop-search-input"
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Keyword…"
            className="w-full bg-transparent font-ui text-sm text-solen-black placeholder:text-solen-grey focus:outline-none"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => {
                setSearchInput('')
                update('q', '')
              }}
              aria-label="Clear search"
              className="px-1.5 font-ui text-xs text-solen-grey hover:text-solen-black"
            >
              ×
            </button>
          )}
        </form>
      </div>

      {/* Categories */}
      {categories.length > 0 && (
        <div>
          <h3 className="mb-3 font-ui text-[11px] font-medium uppercase tracking-[0.18em] text-solen-charcoal">
            Category
          </h3>
          <ul className="flex flex-wrap gap-x-4 gap-y-2 lg:flex-col lg:gap-2">
            <li>
              <button
                type="button"
                onClick={() => update('category', '')}
                className={cn(
                  'font-ui text-sm transition-colors',
                  !currentCategory
                    ? 'font-medium text-solen-black underline underline-offset-4'
                    : 'text-solen-grey hover:text-solen-black'
                )}
              >
                All
              </button>
            </li>
            {categories.map((cat) => (
              <li key={cat.id}>
                <button
                  type="button"
                  onClick={() => update('category', cat.slug)}
                  className={cn(
                    'font-ui text-sm transition-colors',
                    currentCategory === cat.slug
                      ? 'font-medium text-solen-black underline underline-offset-4'
                      : 'text-solen-grey hover:text-solen-black'
                  )}
                >
                  {cat.name}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Collections */}
      {collections.length > 0 && (
        <div>
          <h3 className="mb-3 font-ui text-[11px] font-medium uppercase tracking-[0.18em] text-solen-charcoal">
            Collection
          </h3>
          <ul className="flex flex-wrap gap-x-4 gap-y-2 lg:flex-col lg:gap-2">
            <li>
              <button
                type="button"
                onClick={() => update('collection', '')}
                className={cn(
                  'font-ui text-sm transition-colors',
                  !currentCollection
                    ? 'font-medium text-solen-black underline underline-offset-4'
                    : 'text-solen-grey hover:text-solen-black'
                )}
              >
                All
              </button>
            </li>
            {collections.map((col) => (
              <li key={col.id}>
                <button
                  type="button"
                  onClick={() => update('collection', col.slug)}
                  className={cn(
                    'font-ui text-sm transition-colors',
                    currentCollection === col.slug
                      ? 'font-medium text-solen-black underline underline-offset-4'
                      : 'text-solen-grey hover:text-solen-black'
                  )}
                >
                  {col.name}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Availability */}
      <div>
        <h3 className="mb-3 font-ui text-[11px] font-medium uppercase tracking-[0.18em] text-solen-charcoal">
          Availability
        </h3>
        <button
          type="button"
          onClick={() => update('in_stock', currentInStock ? '' : 'true')}
          className={cn(
            'font-ui text-sm transition-colors',
            currentInStock
              ? 'font-medium text-solen-black underline underline-offset-4'
              : 'text-solen-grey hover:text-solen-black'
          )}
        >
          In Stock Only
        </button>
      </div>

      {/* Sort */}
      <div>
        <h3 className="mb-3 font-ui text-[11px] font-medium uppercase tracking-[0.18em] text-solen-charcoal">
          Sort By
        </h3>
        <ul className="flex flex-wrap gap-x-4 gap-y-2 lg:flex-col lg:gap-2">
          {SORT_OPTIONS.map((opt) => (
            <li key={opt.value || 'newest'}>
              <button
                type="button"
                onClick={() => update('sort', opt.value)}
                className={cn(
                  'font-ui text-sm transition-colors',
                  (currentSort ?? '') === opt.value
                    ? 'font-medium text-solen-black underline underline-offset-4'
                    : 'text-solen-grey hover:text-solen-black'
                )}
              >
                {opt.label}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {hasActiveFilters && (
        <button
          type="button"
          onClick={clearAll}
          className="self-start font-ui text-xs uppercase tracking-[0.16em] text-solen-charcoal underline underline-offset-4 hover:text-solen-black"
        >
          Reset Filters
        </button>
      )}
    </aside>
  )
}
