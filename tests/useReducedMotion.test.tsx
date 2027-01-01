import { describe, expect, it, vi, beforeEach } from 'vitest'
import { act, render, screen } from '@testing-library/react'
import { useReducedMotion } from '../src/renderer/src/hooks/useReducedMotion'

const mockMatchMedia = vi.fn()
const state = { matches: false }
let changeListener: (() => void) | undefined

function Probe(): JSX.Element {
  const reduced = useReducedMotion()
  return <span data-testid="reduced">{String(reduced)}</span>
}

beforeEach(() => {
  state.matches = false
  changeListener = undefined
  mockMatchMedia.mockImplementation(() => ({
    get matches() {
      return state.matches
    },
    addEventListener: vi.fn((_type: string, cb: () => void) => {
      changeListener = cb
    }),
    removeEventListener: vi.fn()
  }))
  window.matchMedia = mockMatchMedia
})

describe('useReducedMotion', () => {
  it('returns false when prefers-reduced-motion is not set', () => {
    render(<Probe />)
    expect(screen.getByTestId('reduced').textContent).toBe('false')
    expect(mockMatchMedia).toHaveBeenCalledWith('(prefers-reduced-motion: reduce)')
  })

  it('returns true when prefers-reduced-motion is set', () => {
    state.matches = true
    render(<Probe />)
    expect(screen.getByTestId('reduced').textContent).toBe('true')
  })

  it('updates when the media query changes', () => {
    render(<Probe />)
    expect(screen.getByTestId('reduced').textContent).toBe('false')
    expect(changeListener).toBeDefined()

    state.matches = true
    act(() => {
      changeListener!()
    })
    expect(screen.getByTestId('reduced').textContent).toBe('true')
  })
})
