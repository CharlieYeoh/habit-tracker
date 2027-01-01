import { describe, expect, it } from 'vitest'
import * as fc from 'fast-check'
import { addDays, getDateRange, getDayOfWeek, getTodayKey } from '../src/core/dates'
import {
  aggregateDailyHeat,
  buildHeatmap,
  computeHabitStats,
  getDueToday,
  isScheduledOn
} from '../src/core/stats'
import type { DateKey, Habit, HabitId } from '../src/core/types'

function makeDailyHabit(createdAt: DateKey, completedDates: readonly DateKey[]): Habit {
  return {
    id: 'h-1' as HabitId,
    name: 'Read',
    color: 'mint',
    frequency: { kind: 'daily' },
    reminder: { enabled: false },
    createdAt,
    completedDates
  }
}

describe('computeHabitStats (unit tests)', () => {
  it('returns zeros when nothing is completed', () => {
    const habit = makeDailyHabit('2025-05-01' as DateKey, [])
    expect(computeHabitStats(habit, '2025-05-05' as DateKey)).toEqual({
      currentStreak: 0,
      longestStreak: 0,
      completionRateThisMonth: 0
    })
  })

  it('keeps active streak alive mid-day when today is not yet completed', () => {
    const habit = makeDailyHabit('2025-05-01' as DateKey, [
      '2025-05-01' as DateKey,
      '2025-05-02' as DateKey,
      '2025-05-03' as DateKey
    ])
    const stats = computeHabitStats(habit, '2025-05-04' as DateKey)
    expect(stats.currentStreak).toBe(3)
    expect(stats.longestStreak).toBe(3)
    expect(stats.completionRateThisMonth).toBe(75) // 3 / 4 days
  })

  it('resets current streak after a missed day while keeping longestStreak', () => {
    const habit = makeDailyHabit('2025-05-01' as DateKey, [
      '2025-05-01' as DateKey,
      '2025-05-02' as DateKey,
      '2025-05-03' as DateKey,
      '2025-05-05' as DateKey
    ])
    const stats = computeHabitStats(habit, '2025-05-05' as DateKey)
    expect(stats.currentStreak).toBe(1)
    expect(stats.longestStreak).toBe(3)
    expect(stats.completionRateThisMonth).toBe(80) // 4 / 5 days
  })
})

describe('computeHabitStats (property-based invariants)', () => {
  const start = '2025-01-01' as DateKey
  const allDays = getDateRange(start, '2025-02-28' as DateKey)

  it('always satisfies core invariants for any subset of completed dates', () => {
    fc.assert(
      fc.property(
        fc.subarray(allDays.slice()),
        fc.integer({ min: 0, max: allDays.length - 1 }),
        (completed, todayIdx) => {
          const today = allDays[todayIdx]!
          const habit = makeDailyHabit(start, completed)
          const stats = computeHabitStats(habit, today)

          expect(stats.currentStreak).toBeGreaterThanOrEqual(0)
          expect(stats.longestStreak).toBeGreaterThanOrEqual(stats.currentStreak)
          expect(stats.completionRateThisMonth).toBeGreaterThanOrEqual(0)
          expect(stats.completionRateThisMonth).toBeLessThanOrEqual(100)
          expect(Number.isInteger(stats.completionRateThisMonth)).toBe(true)
        }
      )
    )
  })

  it('heatmap always has the exact requested length and ends on today', () => {
    const today = '2025-05-10' as DateKey
    const habit = makeDailyHabit(addDays(today, -100), [])
    const cells = buildHeatmap(habit, today, 365)
    expect(cells).toHaveLength(365)
    expect(cells[cells.length - 1]?.date).toBe(today)
  })
})

describe('dates & scheduling (killing Stryker mutants)', () => {
  it('getTodayKey formats local year, 1-indexed month, and padded day', () => {
    const sample = new Date(2025, 0, 5) // Jan 5, 2025 (month index 0!)
    expect(getTodayKey(sample)).toBe('2025-01-05')
  })

  it('getDayOfWeek returns UTC day index (0=Sun..6=Sat)', () => {
    expect(getDayOfWeek('2025-05-04' as DateKey)).toBe(0) // Sunday
    expect(getDayOfWeek('2025-05-05' as DateKey)).toBe(1) // Monday
  })

  it('isScheduledOn handles createdAt boundary, weekly, and specificDays', () => {
    const weeklyHabit: Habit = {
      id: 'w-1' as HabitId,
      name: 'Gym',
      color: 'coral',
      frequency: { kind: 'weekly', timesPerWeek: 3 },
      reminder: { enabled: false },
      createdAt: '2025-05-05' as DateKey,
      completedDates: []
    }
    expect(isScheduledOn(weeklyHabit, '2025-05-04' as DateKey)).toBe(false)
    expect(isScheduledOn(weeklyHabit, '2025-05-05' as DateKey)).toBe(true)

    const monWedHabit: Habit = {
      ...weeklyHabit,
      frequency: { kind: 'specificDays', days: [1, 3] } // Mon, Wed
    }
    expect(isScheduledOn(monWedHabit, '2025-05-05' as DateKey)).toBe(true) // Mon
    expect(isScheduledOn(monWedHabit, '2025-05-06' as DateKey)).toBe(false) // Tue
    expect(isScheduledOn(monWedHabit, '2025-05-07' as DateKey)).toBe(true) // Wed
  })

  it('skips unscheduled days without breaking current or longest streak', () => {
    // Created Mon May 5, scheduled Mon (5) and Wed (7) only.
    const habit: Habit = {
      id: 's-1' as HabitId,
      name: 'Piano',
      color: 'sky',
      frequency: { kind: 'specificDays', days: [1, 3] },
      reminder: { enabled: false },
      createdAt: '2025-05-05' as DateKey,
      completedDates: ['2025-05-05' as DateKey, '2025-05-07' as DateKey]
    }
    const stats = computeHabitStats(habit, '2025-05-07' as DateKey)
    expect(stats.currentStreak).toBe(2)
    expect(stats.longestStreak).toBe(2)
    expect(stats.completionRateThisMonth).toBe(100) // 2 / 2 scheduled days
  })

  it('returns 0% completion when no days are scheduled yet this month', () => {
    const habit = makeDailyHabit('2025-06-01' as DateKey, [])
    expect(computeHabitStats(habit, '2025-05-10' as DateKey)).toEqual({
      currentStreak: 0,
      longestStreak: 0,
      completionRateThisMonth: 0
    })
  })

  it('heatmap marks scheduled accurately', () => {
    const today = '2025-05-10' as DateKey
    const habit = makeDailyHabit('2025-05-08' as DateKey, [today])
    const cells = buildHeatmap(habit, today, 5)
    expect(cells.map((c) => ({ date: c.date, scheduled: c.scheduled }))).toEqual([
      { date: '2025-05-06', scheduled: false },
      { date: '2025-05-07', scheduled: false },
      { date: '2025-05-08', scheduled: true },
      { date: '2025-05-09', scheduled: true },
      { date: '2025-05-10', scheduled: true }
    ])
  })
})

describe('aggregateDailyHeat (combined daily progress)', () => {
  const read: Habit = {
    id: 'h-1' as HabitId,
    name: 'Read',
    color: 'mint',
    frequency: { kind: 'daily' },
    reminder: { enabled: false },
    createdAt: '2025-05-01' as DateKey,
    completedDates: []
  }
  const gym: Habit = {
    id: 'h-2' as HabitId,
    name: 'Gym',
    color: 'coral',
    frequency: { kind: 'daily' },
    reminder: { enabled: false },
    createdAt: '2025-05-01' as DateKey,
    completedDates: []
  }

  it('heat is 0 when no habit is scheduled that day', () => {
    const monWed = {
      ...read,
      frequency: { kind: 'specificDays', days: [1, 3] } as const
    }
    // 2025-05-06 is a Tuesday — not scheduled for a Mon/Wed habit.
    expect(aggregateDailyHeat([monWed], '2025-05-06' as DateKey).heat).toBe(0)
  })

  it('heat is 0 before a habit is created', () => {
    expect(aggregateDailyHeat([read], '2025-04-30' as DateKey).heat).toBe(0)
  })

  it('heat reaches 1 only when every scheduled habit is completed', () => {
    const day = '2025-05-02' as DateKey // Friday
    const onlyRead = { ...read, completedDates: [day] }
    expect(aggregateDailyHeat([onlyRead], day).heat).toBe(1)

    const bothDone = {
      ...read,
      completedDates: [day]
    }
    const bothGym = { ...gym, completedDates: [day] }
    expect(aggregateDailyHeat([bothDone, bothGym], day).heat).toBe(1)
  })

  it('heat is fractional when some scheduled habits are incomplete', () => {
    const day = '2025-05-02' as DateKey
    const readDone = { ...read, completedDates: [day] }
    const gymNotDone = { ...gym, completedDates: [] }
    expect(aggregateDailyHeat([readDone, gymNotDone], day).heat).toBe(0.5)
  })

  it('heat is 0 when a completed date is not a scheduled day', () => {
    // Mon/Wed habit completed on a Tuesday (day 2) — not scheduled.
    const monWed = {
      ...read,
      frequency: { kind: 'specificDays', days: [1, 3] } as const
    }
    const completedTuesday = {
      ...monWed,
      completedDates: ['2025-05-06' as DateKey]
    }
    expect(aggregateDailyHeat([completedTuesday], '2025-05-06' as DateKey).heat).toBe(0)
  })
})

describe('getDueToday (standardized guard for the one-done-hides-all bug)', () => {
  const read: Habit = {
    id: 'h-1' as HabitId,
    name: 'Read',
    color: 'mint',
    frequency: { kind: 'daily' },
    reminder: { enabled: false },
    createdAt: '2025-05-01' as DateKey,
    completedDates: []
  }
  const gym: Habit = {
    id: 'h-2' as HabitId,
    name: 'Gym',
    color: 'coral',
    frequency: { kind: 'daily' },
    reminder: { enabled: false },
    createdAt: '2025-05-01' as DateKey,
    completedDates: []
  }

  it('keeps an incomplete habit due even when another habit is done today', () => {
    const today = '2025-05-02' as DateKey
    const readDone = { ...read, completedDates: [today] }
    const due = getDueToday([readDone, gym], today)
    expect(due.map((h) => h.id)).toEqual([gym.id])
  })

  it('returns nothing when every due habit is done today', () => {
    const today = '2025-05-02' as DateKey
    const readDone = { ...read, completedDates: [today] }
    const gymDone = { ...gym, completedDates: [today] }
    expect(getDueToday([readDone, gymDone], today)).toEqual([])
  })

  it('returns nothing when nothing is scheduled today', () => {
    const today = '2025-05-02' as DateKey // Friday
    const monWed = { ...read, frequency: { kind: 'specificDays', days: [1, 3] } as const }
    expect(getDueToday([monWed], today)).toEqual([])
  })

  it('returns nothing before a habit is created', () => {
    expect(getDueToday([read], '2025-04-30' as DateKey)).toEqual([])
  })

  it('includes a specificDays habit on one of its scheduled days', () => {
    const today = '2025-05-05' as DateKey // Monday
    const monWed = { ...read, frequency: { kind: 'specificDays', days: [1, 3] } as const }
    expect(getDueToday([monWed], today).map((h) => h.id)).toEqual([read.id])
  })
})