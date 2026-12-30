export type DateKey = string & { readonly __brand: 'DateKey' }
export type TimeOfDay = string & { readonly __brand: 'TimeOfDay' }
export type HabitId = string & { readonly __brand: 'HabitId' }

export type HabitColor = 'coral' | 'amber' | 'mint' | 'sky' | 'indigo' | 'violet' | 'rose'

export type DayOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6

export type NonEmptyDays = readonly [DayOfWeek, ...DayOfWeek[]]

export type TargetFrequency =
  | { readonly kind: 'daily' }
  | { readonly kind: 'weekly'; readonly timesPerWeek: 1 | 2 | 3 | 4 | 5 | 6 | 7 }
  | { readonly kind: 'specificDays'; readonly days: NonEmptyDays }

type ReminderSettings =
  | { readonly enabled: false }
  | {
      readonly enabled: true
      readonly time: TimeOfDay
      readonly days: NonEmptyDays
    }

export interface Habit {
  readonly id: HabitId
  readonly name: string
  readonly color: HabitColor
  readonly frequency: TargetFrequency
  readonly reminder: ReminderSettings
  readonly createdAt: DateKey
  readonly completedDates: readonly DateKey[]
}

export interface HabitStore {
  readonly version: 1
  readonly habits: readonly Habit[]
}

export interface HabitStats {
  readonly currentStreak: number
  readonly longestStreak: number
  readonly completionRateThisMonth: number // 0..100 integer
}

export interface HeatmapCell {
  readonly date: DateKey
  readonly completed: boolean
  readonly scheduled: boolean
}