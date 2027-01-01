import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { useReducedMotion } from '../../hooks/useReducedMotion'

interface AnimatedSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {}

/**
 * Dropdown with a subtle lift on hover.
 * Keeps the native select behavior; GSAP only adds the motion layer.
 */
export function AnimatedSelect({
  className = '',
  ...rest
}: AnimatedSelectProps): React.JSX.Element {
  const ref = useRef<HTMLSelectElement>(null)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    if (reducedMotion || !ref.current) return

    const el = ref.current
    const ctx = gsap.context(() => {
      el.addEventListener('mouseenter', (): void => {
        gsap.to(el, { scale: 1.02, duration: 0.2 })
      })
      el.addEventListener('mouseleave', (): void => {
        gsap.to(el, { scale: 1, duration: 0.2 })
      })
    })

    return (): void => ctx.revert()
  }, [reducedMotion])

  return (
    <select ref={ref} className={`select-input ${className}`} {...rest} />
  )
}
