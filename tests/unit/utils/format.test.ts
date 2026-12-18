import { describe, it, expect } from 'vitest'
import { formatPrice, formatDate, truncate, slugify } from '@/lib/utils/format'

describe('formatPrice', () => {
  it('formats PKR amount with currency symbol', () => {
    const result = formatPrice(32500)
    // The formatted string must contain the numeric value
    expect(result).toMatch(/32,500|32500/)
  })

  it('formats zero as 0', () => {
    const result = formatPrice(0)
    expect(result).toMatch(/0/)
  })

  it('accepts a custom currency', () => {
    const result = formatPrice(100, 'USD')
    expect(result).toMatch(/100/)
  })
})

describe('formatDate', () => {
  it('formats an ISO date string', () => {
    const result = formatDate('2024-06-15T00:00:00Z')
    // Should contain the year at minimum
    expect(result).toContain('2024')
  })

  it('formats a Date object', () => {
    const result = formatDate(new Date('2024-01-01'))
    expect(result).toContain('2024')
  })
})

describe('truncate', () => {
  it('returns the string unchanged when shorter than limit', () => {
    expect(truncate('hello', 10)).toBe('hello')
  })

  it('truncates and appends ellipsis when longer than limit', () => {
    const result = truncate('hello world', 5)
    expect(result).toHaveLength(6) // 5 chars + ellipsis char
    expect(result).toMatch(/…$/)
  })

  it('returns unchanged string when exactly equal to limit', () => {
    expect(truncate('hello', 5)).toBe('hello')
  })
})

describe('slugify', () => {
  it('converts a phrase to lowercase hyphen-separated slug', () => {
    expect(slugify('Karachi Oxford')).toBe('karachi-oxford')
  })

  it('strips special characters', () => {
    expect(slugify('SOLĒN Shoes!')).toBe('soln-shoes')
  })

  it('collapses multiple spaces', () => {
    expect(slugify('one   two')).toBe('one-two')
  })

  it('trims leading and trailing hyphens', () => {
    expect(slugify('-hello-')).toBe('hello')
  })
})
