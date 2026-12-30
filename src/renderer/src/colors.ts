import type { HabitColor } from '../../core/types'

export const HABIT_COLOR_HEX: Record<HabitColor, { readonly main: string; readonly soft: string }> = {
  coral: { main: '#f97066', soft: '#ffe4e1' },
  amber: { main: '#f59e0b', soft: '#fef3c7' },
  mint: { main: '#10b981', soft: '#d1fae5' },
  sky: { main: '#0ea5e9', soft: '#e0f2fe' },
  indigo: { main: '#6366f1', soft: '#e0e7ff' },
  violet: { main: '#8b5cf6', soft: '#ede9fe' },
  rose: { main: '#f43f5e', soft: '#ffe4e6' }
}

export const HABIT_COLOR_LIST: readonly HabitColor[] = [
  'coral',
  'amber',
  'mint',
  'sky',
  'indigo',
  'violet',
  'rose'
]