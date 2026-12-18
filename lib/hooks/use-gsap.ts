'use client'

import { useGSAP } from '@gsap/react'

// Guard so ScrollTrigger is only registered once per module load.
let _registered = false

export function registerGSAP() {
  if (_registered) return
  _registered = true
  // Dynamic imports keep GSAP out of the Server Component module graph.
  Promise.all([
    import('gsap').then((m) => m.gsap),
    import('gsap/ScrollTrigger').then((m) => m.ScrollTrigger),
  ]).then(([gsap, ScrollTrigger]) => {
    gsap.registerPlugin(ScrollTrigger)
  })
}

export { useGSAP }
