import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { useReducedMotion } from '../../hooks/useReducedMotion'

interface AnimatedColorDotProps {
  readonly color: string
  readonly active: boolean
  readonly onClick: () => void
  readonly ariaLabel: string
}

/**
 * Color picker dot with a click (press-down) animation.
 * Hover styling stays in CSS; click gets a GSAP press-down.
 */
export function AnimatedColorDot({
  color,
  active,
  onClick,
  ariaLabel
}: AnimatedColorDotProps): React.JSX.Element {
  const ref = useRef<HTMLButtonElement>(null)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    if (reducedMotion || !ref.current) return

    const el = ref.current
    const ctx = gsap.context(() => {
      el.addEventListener('mousedown', (): void => {
        gsap.to(el, { scale: 0.82, duration: 0.1, yoyo: true, repeat: 1 })
      })
    })

    return (): void => ctx.revert()
  }, [reducedMotion])

  return (
    <button
      ref={ref}
      type="button"
      className={`color-dot ${active ? 'color-dot-active' : ''}`}
      style={{ backgroundColor: color }}
      onClick={onClick}
      aria-label={ariaLabel}
    />
  )
}
