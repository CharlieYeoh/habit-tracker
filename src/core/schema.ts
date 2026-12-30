import { z } from 'zod'
import type {
  DateKey,
  DayOfWeek,
  Habit,
  HabitId,
  HabitStore,
  NonEmptyDays,
  TimeOfDay
} from './types'

const DATE_KEY_REGEX = /^\d{4}-\d{2}-\d{2}$/
const TIME_OF_DAY_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/

const DateKeySchema = z
  .string()
  .regex(DATE_KEY_REGEX, 'Expected date in YYYY-MM-DD format')
  .refine((value) => {
    const [yearStr, monthStr, dayStr] = value.split('-')
    const year = Number(yearStr)
    const month = Number(monthStr)
    const day = Number(dayStr)
    const date = new Date(Date.UTC(year, month - 1, day))
    return (
      date.getUTCFullYear() === year &&
      date.getUTCMonth() === month - 1 &&
      date.getUTCDate() === day
    )
  }, 'Invalid calendar date')
  .transform((value): DateKey => value as DateKey)

const TimeOfDaySchema = z
  .string()
  .regex(TIME_OF_DAY_REGEX, 'Expected 24-hour time in HH:mm format')
  .transform((value): TimeOfDay => value as TimeOfDay)

const HabitIdSchema = z
  .string()
  .min(1, 'Habit ID cannot be empty')
  .transform((value): HabitId => value as HabitId)

const HabitColorSchema = z.enum([
  'coral',
  'amber',
  'mint',
  'sky',
  'indigo',
  'violet',
  'rose'
])

const DayOfWeekSchema: z.ZodType<DayOfWeek> = z.union([
  z.literal(0),
  z.literal(1),
  z.literal(2),
  z.literal(3),
  z.literal(4),
  z.literal(5),
  z.literal(6)
])

const NonEmptyDaysSchema: z.ZodType<NonEmptyDays> = z
  .array(DayOfWeekSchema)
  .min(1, 'Select at least one day')
  .refine(
    (days) => new Set(days).size === days.length,
    'Days must not contain duplicates'
  )
  .transform((days): NonEmptyDays => [days[0]!, ...days.slice(1)])

const TargetFrequencySchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('daily') }),
  z.object({
    kind: z.literal('weekly'),
    timesPerWeek: z.union([
      z.literal(1),
      z.literal(2),
      z.literal(3),
      z.literal(4),
      z.literal(5),
      z.literal(6),
      z.literal(7)
    ])
  }),
  z.object({
    kind: z.literal('specificDays'),
    days: NonEmptyDaysSchema
  })
])

const ReminderSettingsSchema = z.discriminatedUnion('enabled', [
  z.object({ enabled: z.literal(false) }),
  z.object({
    enabled: z.literal(true),
    time: TimeOfDaySchema,
    days: NonEmptyDaysSchema
  })
])

const HabitSchema: z.ZodType<Habit> = z.object({
  id: HabitIdSchema,
  name: z.string().trim().min(1, 'Habit name cannot be empty').max(80),
  color: HabitColorSchema,
  frequency: TargetFrequencySchema,
  reminder: ReminderSettingsSchema,
  createdAt: DateKeySchema,
  completedDates: z
    .array(DateKeySchema)
    .refine(
      (dates) => new Set(dates).size === dates.length,
      'completedDates must not contain duplicates'
    )
})

const HabitStoreSchema: z.ZodType<HabitStore> = z.object({
  version: z.literal(1),
  habits: z.array(HabitSchema)
})

export function parseHabitStore(raw: unknown): z.ZodSafeParseResult<HabitStore> {
  return HabitStoreSchema.safeParse(raw)
}