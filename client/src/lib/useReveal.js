import { useEffect, useRef } from 'react'

/**
 * Attaches Intersection Observer to all elements with .reveal, .reveal-left,
 * .reveal-right, .reveal-scale inside the given container (defaults to document).
 * Call this once per page in a useEffect.
 */
export function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale')
    if (!els.length) return

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12 }
    )

    els.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])
}
