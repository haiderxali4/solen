import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ProductForm } from '@/components/admin/product-form'

// Mock next/navigation
vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    back: vi.fn(),
    refresh: vi.fn(),
  }),
}))

// Mock server actions
vi.mock('@/lib/actions/admin/products', () => ({
  createProductAction: vi.fn(),
  updateProductAction: vi.fn(),
}))

describe('ProductForm', () => {
  it('renders product form with empty fields for new product', () => {
    render(<ProductForm />)

    expect(screen.getByText('Name *')).toBeInTheDocument()
    expect(screen.getByText('Slug *')).toBeInTheDocument()
    expect(screen.getByText('Price *')).toBeInTheDocument()
    expect(screen.getByText('Stock Quantity *')).toBeInTheDocument()
  })

  it('renders product form with populated fields for existing product', () => {
    const mockProduct = {
      id: '1',
      name: 'Test Sandal',
      slug: 'test-sandal',
      description: 'A test sandal',
      short_description: 'Test',
      price: 5000,
      compare_at_price: null,
      cost_price: null,
      sku: 'TEST-001',
      category_id: null,
      is_active: true,
      is_featured: false,
      stock_quantity: 10,
      weight_grams: null,
      material: 'Leather',
      care_instructions: null,
    }

    render(<ProductForm product={mockProduct} />)

    // Check that form fields are populated
    const nameInputs = screen.getAllByDisplayValue('Test Sandal')
    expect(nameInputs.length).toBeGreaterThan(0)

    const slugInputs = screen.getAllByDisplayValue('test-sandal')
    expect(slugInputs.length).toBeGreaterThan(0)
  })

  it('displays create button for new product', () => {
    render(<ProductForm />)
    expect(screen.getByRole('button', { name: /create product/i })).toBeInTheDocument()
  })
})
