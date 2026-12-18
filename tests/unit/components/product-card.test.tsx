import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import React from 'react'
import { ProductCard } from '@/components/store/product-card'
import type { Product } from '@/types'
import type { Database } from '@/types/database'

type ProductImage = Database['public']['Tables']['product_images']['Row']

const mockProduct: Product = {
  id: 'prod-1',
  name: 'Karachi Oxford',
  slug: 'karachi-oxford',
  description: 'A refined Oxford built for the modern gentleman.',
  short_description: 'Refined Oxford.',
  price: 32500,
  compare_at_price: 38000,
  cost_price: null,
  sku: 'SOL-001',
  category_id: null,
  is_active: true,
  is_featured: true,
  stock_quantity: 10,
  weight_grams: 820,
  material: 'Full-grain calf leather',
  care_instructions: null,
  created_at: '2024-01-01T00:00:00Z',
  updated_at: '2024-01-01T00:00:00Z',
}

const mockImage: ProductImage = {
  id: 'img-1',
  product_id: 'prod-1',
  url: '/images/oxford-1.jpg',
  alt_text: 'Karachi Oxford in black',
  sort_order: 0,
  is_primary: true,
}

describe('ProductCard', () => {
  it('renders product name', () => {
    render(<ProductCard product={mockProduct} />)
    expect(screen.getByText('Karachi Oxford')).toBeInTheDocument()
  })

  it('renders formatted price', () => {
    render(<ProductCard product={mockProduct} />)
    // formatPrice(32500, 'PKR') — check some part of the formatted output
    const priceEl = screen.getByText(/32,500|32500/)
    expect(priceEl).toBeInTheDocument()
  })

  it('renders compare_at_price with strikethrough when higher than price', () => {
    render(<ProductCard product={mockProduct} />)
    const strikeEl = screen.getByText(/38,000|38000/)
    expect(strikeEl).toBeInTheDocument()
    expect(strikeEl).toHaveClass('line-through')
  })

  it('does not render compare_at_price when it is null', () => {
    const noCompare: Product = { ...mockProduct, compare_at_price: null }
    render(<ProductCard product={noCompare} />)
    expect(screen.queryByText(/38,000|38000/)).not.toBeInTheDocument()
  })

  it('renders View Product link pointing to product slug', () => {
    render(<ProductCard product={mockProduct} />)
    const link = screen.getByRole('link')
    expect(link).toHaveAttribute('href', '/product/karachi-oxford')
  })

  it('renders without primaryImage and shows fallback', () => {
    render(<ProductCard product={mockProduct} primaryImage={null} />)
    expect(screen.getByText('THRIFTKICKS')).toBeInTheDocument()
  })

  it('renders with primaryImage alt text', () => {
    render(<ProductCard product={mockProduct} primaryImage={mockImage} />)
    const img = screen.getByRole('img')
    expect(img).toHaveAttribute('alt', 'Karachi Oxford in black')
  })
})
