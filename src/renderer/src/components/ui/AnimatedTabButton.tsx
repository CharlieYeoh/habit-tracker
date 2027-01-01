import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'

interface AnimatedTabButtonProps {
  readonly children: React.ReactNode
  readonly active: boolean
  readonly onClick: () => void
  readonly className?: string
}

/**
 * Tab button that 'gravitates' towards the mouse as it gets near.
 * Industry-standard magnetic button effect using GSAP.
 */
export function AnimatedTabButton({
  children,
  active,
  onClick,
  className
}: AnimatedTabButtonProps): React.JSX.Element {
  const ref = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const handleMove = (e: MouseEvent): void => {
      const rect = el.getBoundingClientRect()
      const x = (e.clientX - rect.left - rect.width / 2) * 0.35
      const y = (e.clientY - rect.top - rect.height / 2) * 0.35
      gsap.to(el, { x, y, duration: 0.5, ease: 'power2.out' })
    }

    const handleLeave = (): void => {
      gsap.to(el, { x: 0, y: 0, duration: 0.5, ease: 'power2.out' })
    }

    el.addEventListener('mousemove', handleMove)
    el.addEventListener('mouseleave', handleLeave)

    return (): void => {
      el.removeEventListener('mousemove', handleMove)
      el.removeEventListener('mouseleave', handleLeave)
    }
  }, [])

  return (
    <button
      ref={ref}
      type="button"
      className={`tab-button ${active ? 'tab-active' : ''} ${className || ''}`}
      onClick={onClick}
    >
      {children}
    </button>
  )
}
