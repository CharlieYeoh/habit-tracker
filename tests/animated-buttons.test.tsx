import { describe, expect, it, vi, beforeEach } from 'vitest'
import { render, fireEvent } from '@testing-library/react'

vi.mock('gsap', () => ({
  gsap: {
    to: vi.fn(() => ({ play: vi.fn(), reverse: vi.fn() })),
    context: vi.fn((cb: () => void) => {
      cb()
      return { revert: vi.fn() }
    })
  }
}))

import { gsap } from 'gsap'
import { AnimatedPrimaryButton } from '../src/renderer/src/components/ui/AnimatedPrimaryButton'
import { AnimatedGhostButton } from '../src/renderer/src/components/ui/AnimatedGhostButton'
import { AnimatedDangerButton } from '../src/renderer/src/components/ui/AnimatedDangerButton'
import { AnimatedSecondaryButton } from '../src/renderer/src/components/ui/AnimatedSecondaryButton'

const mockTo = vi.mocked(gsap.to)

beforeEach(() => {
  vi.clearAllMocks()
})

describe('animated buttons (mock gsap)', () => {
  it('AnimatedPrimaryButton: hover 1.05, press 0.95', () => {
    render(<AnimatedPrimaryButton>Save</AnimatedPrimaryButton>)
    expect(mockTo).toHaveBeenCalledWith(expect.any(HTMLElement), {
      scale: 1.05,
      duration: 0.2,
      paused: true
    })
    expect(mockTo).toHaveBeenCalledWith(expect.any(HTMLElement), {
      scale: 0.95,
      duration: 0.1,
      paused: true
    })
  })

  it('AnimatedGhostButton: hover 1.03, press 0.97', () => {
    render(<AnimatedGhostButton>Year</AnimatedGhostButton>)
    expect(mockTo).toHaveBeenCalledWith(expect.any(HTMLElement), {
      scale: 1.03,
      duration: 0.2,
      paused: true
    })
    expect(mockTo).toHaveBeenCalledWith(expect.any(HTMLElement), {
      scale: 0.97,
      duration: 0.1,
      paused: true
    })
  })

  it('AnimatedDangerButton: hover 1.04, press 0.96, has btn-danger class', () => {
    const { container } = render(<AnimatedDangerButton>✕</AnimatedDangerButton>)
    expect((container.firstChild as HTMLElement).className).toContain('btn-danger')
    expect(mockTo).toHaveBeenCalledWith(expect.any(HTMLElement), {
      scale: 1.04,
      duration: 0.2,
      paused: true
    })
    expect(mockTo).toHaveBeenCalledWith(expect.any(HTMLElement), {
      scale: 0.96,
      duration: 0.1,
      paused: true
    })
  })

  it('AnimatedSecondaryButton: hover 1.04, press 0.96, has btn-secondary class', () => {
    const { container } = render(<AnimatedSecondaryButton>Export</AnimatedSecondaryButton>)
    expect((container.firstChild as HTMLElement).className).toContain('btn-secondary')
    expect(mockTo).toHaveBeenCalledWith(expect.any(HTMLElement), {
      scale: 1.04,
      duration: 0.2,
      paused: true
    })
    expect(mockTo).toHaveBeenCalledWith(expect.any(HTMLElement), {
      scale: 0.96,
      duration: 0.1,
      paused: true
    })
  })

  it('skips gsap setup when disabled', () => {
    mockTo.mockClear()
    render(<AnimatedPrimaryButton disabled>Save</AnimatedPrimaryButton>)
    expect(mockTo).not.toHaveBeenCalled()
  })

  it('uses the button element as the animation target', () => {
    mockTo.mockClear()
    const { container } = render(<AnimatedPrimaryButton>Save</AnimatedPrimaryButton>)
    const button = container.firstChild as HTMLElement
    fireEvent.mouseDown(button)
    expect(mockTo).toHaveBeenCalledWith(button, expect.objectContaining({ paused: true }))
  })
})
