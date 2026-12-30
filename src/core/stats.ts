import { addDays, getDateRange, getDayOfWeek, getDaysInMonthUpTo } from './dates'
import type { DateKey, Habit, HabitStats, HeatmapCell } from './types'

export function isScheduledOn(habit: Habit, date: DateKey): boolean {
  if (date < habit.createdAt) {
    return false
  }
  switch (habit.frequency.kind) {
    case 'daily':
    case 'weekly':
      return true
    case 'specificDays': {
      const dow = getDayOfWeek(date)
      return habit.frequency.days.includes(dow)
    }
  }
}

export function computeHabitStats(habit: Habit, today: DateKey): HabitStats {
  const completedSet = new Set<DateKey>(habit.completedDates)

  // Current streak: walk backwards from today (skipping unscheduled days).
  // If today is scheduled but not yet completed, start checking from yesterday
  // so the user doesn't lose their active streak mid-day.
  let currentStreak = 0
  let cursor =
    isScheduledOn(habit, today) && !completedSet.has(today)
      ? addDays(today, -1)
      : today

  while (cursor >= habit.createdAt) {
    if (completedSet.has(cursor)) {
      currentStreak += 1
    } else if (isScheduledOn(habit, cursor)) {
      break
    }
    cursor = addDays(cursor, -1)
  }

  // Longest streak: scan forward from createdAt to today.
  let longestStreak = 0
  let running = 0
  for (const date of getDateRange(habit.createdAt, today)) {
    if (completedSet.has(date)) {
      running += 1
      longestStreak = Math.max(longestStreak, running)
    } else if (isScheduledOn(habit, date)) {
      running = 0
    }
  }

  // Completion rate this month (0..100 integer).
  const monthDays = getDaysInMonthUpTo(today)
  const scheduledDays = monthDays.filter((d) => isScheduledOn(habit, d))
  const completedScheduled = scheduledDays.filter((d) => completedSet.has(d))
  const completionRateThisMonth =
    scheduledDays.length === 0
      ? 0
      : Math.round((completedScheduled.length / scheduledDays.length) * 100)

  return {
    currentStreak,
    longestStreak,
    completionRateThisMonth
  }
}

export function buildHeatmap(
  habit: Habit,
  today: DateKey,
  totalDays: number = 365
): readonly HeatmapCell[] {
  const completedSet = new Set<DateKey>(habit.completedDates)
  const start = addDays(today, -(totalDays - 1))
  return getDateRange(start, today).map((date) => ({
    date,
    completed: completedSet.has(date),
    scheduled: isScheduledOn(habit, date)
  }))
}