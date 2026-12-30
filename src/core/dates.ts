import type { DateKey, DayOfWeek } from './types'

function pad2(n: number): string {
  return String(n).padStart(2, '0')
}

function dateFromKey(key: DateKey): Date {
  const [yearStr, monthStr, dayStr] = key.split('-')
  return new Date(Date.UTC(Number(yearStr), Number(monthStr) - 1, Number(dayStr)))
}

function keyFromUTCDate(date: Date): DateKey {
  const y = date.getUTCFullYear()
  const m = pad2(date.getUTCMonth() + 1)
  const d = pad2(date.getUTCDate())
  return `${y}-${m}-${d}` as DateKey
}

export function getTodayKey(now: Date = new Date()): DateKey {
  const y = now.getFullYear()
  const m = pad2(now.getMonth() + 1)
  const d = pad2(now.getDate())
  return `${y}-${m}-${d}` as DateKey
}

export function addDays(key: DateKey, offset: number): DateKey {
  const date = dateFromKey(key)
  date.setUTCDate(date.getUTCDate() + offset)
  return keyFromUTCDate(date)
}

export function getDayOfWeek(key: DateKey): DayOfWeek {
  return dateFromKey(key).getUTCDay() as DayOfWeek
}

export function getDaysInMonthUpTo(today: DateKey): readonly DateKey[] {
  const date = dateFromKey(today)
  const year = date.getUTCFullYear()
  const month = date.getUTCMonth()
  const lastDay = date.getUTCDate()
  const keys: DateKey[] = []
  for (let day = 1; day <= lastDay; day++) {
    keys.push(keyFromUTCDate(new Date(Date.UTC(year, month, day))))
  }
  return keys
}

export function getDateRange(start: DateKey, end: DateKey): readonly DateKey[] {
  const keys: DateKey[] = []
  let current = start
  while (current <= end) {
    keys.push(current)
    current = addDays(current, 1)
  }
  return keys
}