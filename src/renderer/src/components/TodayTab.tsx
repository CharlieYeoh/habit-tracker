import { useState } from 'react'
import { addDays, getDateRange } from '../../../core/dates'
import { aggregateDailyHeat, getDueToday } from '../../../core/stats'
import type {
  DateKey,
  Habit,
  HabitColor,
  HabitId,
  TargetFrequency
} from '../../../core/types'
import { HABIT_COLOR_HEX, HABIT_COLOR_LIST } from '../colors'
import { Heatmap } from './Heatmap'
import { AnimatedColorDot } from './ui/AnimatedColorDot'
import { AnimatedSelect } from './ui/AnimatedSelect'
import { AnimatedPrimaryButton } from './ui/AnimatedPrimaryButton'
import { AnimatedDueItem } from './ui/AnimatedDueItem'
import { AddHabitConfirmation } from './ui/AddHabitConfirmation'

interface TodayTabProps {
  readonly habits: readonly Habit[]
  readonly today: DateKey
  readonly onToggleDate: (habitId: HabitId, date: DateKey) => void
  readonly onAdd: (payload: {
    readonly name: string
    readonly color: HabitColor
    readonly frequency: TargetFrequency
  }) => void
}

export function TodayTab({
  habits,
  today,
  onToggleDate,
  onAdd
}: TodayTabProps): React.JSX.Element {
  const [name, setName] = useState('')
  const [color, setColor] = useState<HabitColor>('mint')
  const [frequencyKind, setFrequencyKind] = useState<'daily' | 'weekly'>('daily')
  const [timesPerWeek, setTimesPerWeek] = useState<1 | 2 | 3 | 4 | 5 | 6 | 7>(3)
  const [showConfirmation, setShowConfirmation] = useState<{ readonly name: string } | null>(null)

  // Habits scheduled today that still need to be logged. Once tapped, they drop off.
  // getDueToday is per-habit: completing one habit never hides another.
  const dueToday = getDueToday(habits, today)

  // Last 30 days ending on today.
  const heatDays = getDateRange(addDays(today, -29), today)

  async function handleAdd(e: React.FormEvent): Promise<void> {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return

    const frequency: TargetFrequency =
      frequencyKind === 'daily'
        ? { kind: 'daily' }
        : { kind: 'weekly', timesPerWeek }

    onAdd({ name: trimmed, color, frequency })
    setShowConfirmation({ name: trimmed })
    setName('')
  }

  return (
    <section className="today-tab">
      {dueToday.length === 0 ? (
        <p className="empty-state">Nothing due today. Enjoy the calm.</p>
      ) : (
        <>
          <h2 className="section-title">Due today</h2>
          <div className="due-list">
            {dueToday.map((habit) => {
              const palette = HABIT_COLOR_HEX[habit.color]
              return (
                <AnimatedDueItem
                  key={habit.id}
                  habitId={habit.id}
                  habitName={habit.name}
                  colorHex={palette.main}
                  today={today}
                  onToggleDate={(id, d) => void onToggleDate(id, d)}
                />
              )
            })}
          </div>
        </>
      )}

      {showConfirmation && (
        <AddHabitConfirmation
          habitName={showConfirmation.name}
          onClose={() => setShowConfirmation(null)}
        />
      )}

      <h2 className="section-title">Progress</h2>
      <p className="heatmap-note">
        Each shade shows how many scheduled habits were done that day.
      </p>
      <Heatmap
        cells={heatDays.map((date) => ({ date, heat: aggregateDailyHeat(habits, date).heat }))}
        colorHex="#6366f1"
        size={20}
        rows={1}
      />

      <form className="add-form" onSubmit={handleAdd}>
        <input
          type="text"
          className="text-input"
          placeholder="Add a habit (e.g. Read 20 min)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={80}
        />

        <div className="color-picker" role="group" aria-label="Habit color">
          {HABIT_COLOR_LIST.map((c) => (
            <AnimatedColorDot
              key={c}
              color={HABIT_COLOR_HEX[c].main}
              active={color === c}
              onClick={() => setColor(c)}
              ariaLabel={c}
            />
          ))}
        </div>

        <AnimatedSelect
          value={frequencyKind}
          onChange={(e) => setFrequencyKind(e.target.value === 'weekly' ? 'weekly' : 'daily')}
          aria-label="Frequency"
        >
          <option value="daily">Daily</option>
          <option value="weekly">Weekly</option>
        </AnimatedSelect>

        {frequencyKind === 'weekly' && (
          <AnimatedSelect
            value={String(timesPerWeek)}
            onChange={(e) =>
              setTimesPerWeek(Number(e.target.value) as 1 | 2 | 3 | 4 | 5 | 6 | 7)
            }
            aria-label="Times per week"
          >
            {[1, 2, 3, 4, 5, 6, 7].map((n) => (
              <option key={n} value={n}>
                {n}x / week
              </option>
            ))}
          </AnimatedSelect>
        )}

        <AnimatedPrimaryButton type="submit">
          Add habit
        </AnimatedPrimaryButton>
      </form>
    </section>
  )
}
