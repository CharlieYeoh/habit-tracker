import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { useReducedMotion } from '../../hooks/useReducedMotion'

interface AnimatedSecondaryButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {}

// Secondary: gentle motion — moderate hover lift, light press.
const HOVER_SCALE = 1.04
const PRESS_SCALE = 0.96
const DURATION = 0.2

export function AnimatedSecondaryButton({
  className = '',
  children,
  disabled,
  ...rest
}: AnimatedSecondaryButtonProps): React.JSX.Element {
  const ref = useRef<HTMLButtonElement>(null)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    if (reducedMotion || disabled || !ref.current) return

    const ctx = gsap.context(() => {
      const hover = gsap.to(ref.current, {
        scale: HOVER_SCALE,
        duration: DURATION,
        paused: true
      })
      const press = gsap.to(ref.current, {
        scale: PRESS_SCALE,
        duration: DURATION * 0.5,
        paused: true
      })

      const el = ref.current!
      el.addEventListener('mouseenter', (): void => {
        hover.play()
      })
      el.addEventListener('mouseleave', (): void => {
        hover.reverse()
        press.reverse()
      })
      el.addEventListener('mousedown', (): void => {
        press.play()
      })
      el.addEventListener('mouseup', (): void => {
        press.reverse()
      })
    })

    return () => ctx.revert()
  }, [reducedMotion, disabled])

  return (
    <button
      ref={ref}
      className={`btn-secondary ${className}`}
      disabled={disabled}
      {...rest}
    >
      {children}
    </button>
  )
}
