import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { useReducedMotion } from '../../hooks/useReducedMotion'

interface AnimatedGhostButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {}

// Ghost: subtle motion — small hover lift, light press.
const HOVER_SCALE = 1.03
const PRESS_SCALE = 0.97
const DURATION = 0.2

export function AnimatedGhostButton({
  className = '',
  children,
  disabled,
  ...rest
}: AnimatedGhostButtonProps): React.JSX.Element {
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
    <button ref={ref} className={`btn-ghost ${className}`} disabled={disabled} {...rest}>
      {children}
    </button>
  )
}
