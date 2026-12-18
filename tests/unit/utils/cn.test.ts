import { describe, it, expect } from 'vitest'
import { cn } from '@/lib/utils/cn'

describe('cn()', () => {
  it('merges class names', () => {
    expect(cn('foo', 'bar')).toBe('foo bar')
  })

  it('handles conditional classes', () => {
    expect(cn('foo', false && 'bar', 'baz')).toBe('foo baz')
  })

  it('resolves Tailwind conflicts — last value wins', () => {
    // tailwind-merge keeps the later padding
    expect(cn('p-2', 'p-4')).toBe('p-4')
  })

  it('resolves text color conflicts', () => {
    expect(cn('text-red-500', 'text-blue-500')).toBe('text-blue-500')
  })

  it('handles undefined and null inputs', () => {
    expect(cn(undefined, null, 'foo')).toBe('foo')
  })

  it('handles object notation', () => {
    expect(cn({ foo: true, bar: false })).toBe('foo')
  })

  it('handles array inputs', () => {
    expect(cn(['foo', 'bar'])).toBe('foo bar')
  })

  it('returns empty string for no inputs', () => {
    expect(cn()).toBe('')
  })
})
