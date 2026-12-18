/**
 * Centralized motion tokens and helpers for THRIFTKICKS.
 * Minimalist, controlled, GPU-friendly (transform & opacity only).
 */

export const MOTION_DURATION = {
  fast: 0.18,
  base: 0.28,
  slow: 0.48,
  showcase: 0.65,
} as const

export const MOTION_EASE = {
  cssOut: 'cubic-bezier(0.22, 1, 0.36, 1)',
  cssInOut: 'cubic-bezier(0.65, 0, 0.35, 1)',
  gsapOut: 'power3.out',
  gsapInOut: 'power2.inOut',
} as const

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function smoothScrollTo(target: string | HTMLElement, offsetPx = 72): void {
  if (typeof window === 'undefined') return
  const el =
    typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target
  if (!el) return

  const top = el.getBoundingClientRect().top + window.scrollY - offsetPx
  window.scrollTo({
    top: Math.max(0, top),
    behavior: prefersReducedMotion() ? 'auto' : 'smooth',
  })
}
