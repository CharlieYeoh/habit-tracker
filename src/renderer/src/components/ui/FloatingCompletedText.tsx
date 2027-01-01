import { useEffect } from 'react'
import { gsap } from 'gsap'

interface FloatingCompletedTextProps {
  readonly x: number
  readonly y: number
  readonly text?: string
  readonly onAnimationEnd: () => void
}

/**
 * Floating text that drifts upward and fades out,
 * like damage numbers appearing when you hit an enemy in a game.
 * Defaults to 'Completed'.
 */
export function FloatingCompletedText({
  x,
  y,
  text = 'Completed',
  onAnimationEnd
}: FloatingCompletedTextProps): React.JSX.Element {
  useEffect(() => {
    const el = document.createElement('div')
    el.textContent = text
    el.className = 'floating-completed-text'
    el.style.left = `${x}px`
    el.style.top = `${y}px`
    document.body.appendChild(el)

    gsap.to(el, {
      y: -44,
      opacity: 0,
      duration: 0.8,
      ease: 'power2.out',
      onComplete: () => {
        el.remove()
        onAnimationEnd()
      }
    })
  }, [x, y, text, onAnimationEnd])

  return <></>
}
