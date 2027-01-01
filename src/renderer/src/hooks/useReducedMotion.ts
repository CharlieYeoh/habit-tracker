import { useSyncExternalStore } from 'react'

/**
 * Tracks the prefers-reduced-motion media query.
 * Returns true when the user has asked the OS to minimize animation.
 *
 * Uses useSyncExternalStore so subscribing to the media query never triggers
 * cascading renders from setState inside an effect.
 */
export function useReducedMotion(): boolean {
  const getSnapshot = (): boolean => {
    if (typeof window === 'undefined' || !window.matchMedia) return false
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  }

  const getServerSnapshot = (): boolean => false

  return useSyncExternalStore(
    (cb): (() => void) => {
      if (typeof window === 'undefined' || !window.matchMedia) return () => {}

      const mql = window.matchMedia('(prefers-reduced-motion: reduce)')
      const handler = (): void => cb()
      mql.addEventListener('change', handler)
      return (): void => mql.removeEventListener('change', handler)
    },
    getSnapshot,
    getServerSnapshot
  )
}
