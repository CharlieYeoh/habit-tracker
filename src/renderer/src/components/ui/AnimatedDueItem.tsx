import { useRef, useState, useCallback } from 'react'
import { gsap } from 'gsap'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { FloatingCompletedText } from './FloatingCompletedText'
import type { DateKey, HabitId } from '../../../../core/types'

interface AnimatedDueItemProps {
  readonly habitId: HabitId
  readonly habitName: string
  readonly colorHex: string
  readonly today: DateKey
  readonly onToggleDate: (habitId: HabitId, date: DateKey) => void
}

/**
 * Due-today habit item with a completion animation:
 * 1. Click captures position relative to the card
 * 2. Card compacts toward the click point
 * 3. Text morphs into a check mark
 * 4. 'Completed' floats upward like game damage text
 */
export function AnimatedDueItem({
  habitId,
  habitName,
  colorHex,
  today,
  onToggleDate
}: AnimatedDueItemProps): React.JSX.Element {
  const ref = useRef<HTMLButtonElement>(null)
  const [textPos, setTextPos] = useState<{ x: number; y: number } | null>(null)
  const [completed, setCompleted] = useState(false)
  const [animating, setAnimating] = useState(false)
  const reducedMotion = useReducedMotion()

  const handleClick = useCallback(
    (e: React.MouseEvent): void => {
      if (reducedMotion || animating || completed) {
        onToggleDate(habitId, today)
        return
      }

      const rect = ref.current?.getBoundingClientRect()
      if (!rect) return

      const clickX = e.clientX - rect.left
      const clickY = e.clientY - rect.top
      // Absolute viewport position for the floating text
      setTextPos({ x: rect.left + clickX, y: rect.top + clickY })
      setAnimating(true)

      // Compact toward the click point
      gsap.to(ref.current!, {
        scale: 0.55,
        x: clickX - rect.width / 2,
        y: clickY - rect.height / 2,
        duration: 0.18,
        ease: 'power2.in',
        onComplete: () => {
          setCompleted(true)
          onToggleDate(habitId, today)
          gsap.to(ref.current!, {
            scale: 1,
            x: 0,
            y: 0,
            duration: 0.25,
            ease: 'back.out(1.7)',
            delay: 0.1
          })
        }
      })
    },
    [habitId, today, onToggleDate, reducedMotion, animating, completed]
  )

  return (
    <span
      className="animated-due-item-wrapper"
      style={{
        position: 'relative',
        display: 'inline-block'
      }}
    >
      <button
        ref={ref}
        type="button"
        className={`due-item ${completed ? 'due-item-completed' : ''}`}
        onClick={handleClick}
        style={{
          borderLeftColor: colorHex,
          transform: animating && !completed ? 'scale(0.55)' : undefined
        }}
      >
        <span
          className="due-color-dot"
          style={{ backgroundColor: colorHex, opacity: completed ? 0 : 1 }}
        />
        {completed ? (
          <span className="check-mark">✓</span>
        ) : (
          <span className="due-name">{habitName}</span>
        )}
      </button>

      {textPos && (
        <FloatingCompletedText
          x={textPos.x}
          y={textPos.y}
          onAnimationEnd={() => setAnimating(false)}
        />
      )}
    </span>
  )
}
