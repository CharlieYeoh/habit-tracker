import { useEffect } from 'react'
import { gsap } from 'gsap'

interface AddHabitConfirmationProps {
  readonly habitName: string
  readonly onClose: () => void
}

/**
 * Card that pops out from the background when a habit is added,
 * with rolling text that reveals the habit name.
 */
export function AddHabitConfirmation({
  habitName,
  onClose
}: AddHabitConfirmationProps): React.JSX.Element {
  useEffect(() => {
    const el = document.createElement('div')
    el.className = 'add-habit-confirmation'
    el.innerHTML = `
      <div class="add-habit-card">
        <span class="add-habit-icon">✨</span>
        <span class="add-habit-text">Added</span>
        <span class="add-habit-name">${habitName}</span>
      </div>
    `
    document.body.appendChild(el)

    const card = el.querySelector('.add-habit-card')!
    const name = el.querySelector('.add-habit-name')!

    // Card pops out from background (scale up from center)
    gsap.fromTo(
      card,
      { scale: 0.6, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.4, ease: 'back.out(1.7)' }
    )

    // Rolling text: reveal the habit name character by character
    const fullText = name.textContent ?? ''
    name.textContent = ''
    const chars = fullText.split('')

    gsap.to(name, {
      duration: 0.6,
      ease: 'power2.out',
      onUpdate: () => {
        const progress = gsap.ticker.time / 0.6
        const showCount = Math.min(Math.floor(progress * chars.length), chars.length)
        name.textContent = chars.slice(0, showCount).join('')
      },
      onComplete: () => {
        name.textContent = fullText
        // Auto-close after a short pause
        gsap.to(el, {
          opacity: 0,
          duration: 0.3,
          delay: 1.5,
          onComplete: () => {
            el.remove()
            onClose()
          }
        })
      }
    })
  }, [habitName, onClose])

  return <></>
}
