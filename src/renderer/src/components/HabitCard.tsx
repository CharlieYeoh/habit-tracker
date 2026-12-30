import { useState } from 'react'
import { addDays, getDayOfWeek } from '../../../core/dates'
import { buildHeatmap, computeHabitStats } from '../../../core/stats'
import type { DateKey, Habit } from '../../../core/types'
import { HABIT_COLOR_HEX } from '../colors'
import { Heatmap } from './Heatmap'

const DAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'] as const

interface HabitCardProps {
  readonly habit: Habit
  readonly today: DateKey
  readonly onToggleDate: (habitId: Habit['id'], date: DateKey) => void
  readonly onDelete: (habitId: Habit['id']) => void
}

export function HabitCard({
  habit,
  today,
  onToggleDate,
  onDelete
}: HabitCardProps): React.JSX.Element {
  const [showHeatmap, setShowHeatmap] = useState(false)
  const palette = HABIT_COLOR_HEX[habit.color]
  const stats = computeHabitStats(habit, today)
  const completedSet = new Set<DateKey>(habit.completedDates)

  // Last 7 days ending on today
  const weekDays: DateKey[] = []
  for (let i = 6; i >= 0; i--) {
    weekDays.push(addDays(today, -i))
  }

  return (
    <article className="habit-card" style={{ borderLeftColor: palette.main }}>
      <div className="habit-header">
        <div>
          <h2 className="habit-name">{habit.name}</h2>
          <div className="habit-meta">
            <span>🔥 {stats.currentStreak}d streak</span>
            <span>🏆 {stats.longestStreak}d best</span>
            <span>📊 {stats.completionRateThisMonth}% this month</span>
          </div>
        </div>
        <div className="habit-actions">
          <button
            type="button"
            className="btn-ghost"
            onClick={() => setShowHeatmap((prev) => !prev)}
          >
            {showHeatmap ? 'Hide Year' : 'Year'}
          </button>
          <button
            type="button"
            className="btn-ghost btn-danger"
            onClick={() => onDelete(habit.id)}
            aria-label={`Delete ${habit.name}`}
          >
            ✕
          </button>
        </div>
      </div>

      <div className="week-row">
        {weekDays.map((date) => {
          const done = completedSet.has(date)
          const label = DAY_LABELS[getDayOfWeek(date)] ?? '?'
          const isToday = date === today
          return (
            <button
              key={date}
              type="button"
              className={`day-pill ${done ? 'day-pill-done' : ''} ${isToday ? 'day-pill-today' : ''}`}
              style={
                done
                  ? { backgroundColor: palette.main, borderColor: palette.main, color: '#fff' }
                  : { backgroundColor: palette.soft, borderColor: palette.soft, color: '#374151' }
              }
              onClick={() => onToggleDate(habit.id, date)}
              title={date}
              aria-pressed={done}
            >
              <span className="day-label">{label}</span>
              <span className="day-num">{Number(date.slice(8))}</span>
              {done && <span className="day-check">✓</span>}
            </button>
          )
        })}
      </div>

      {showHeatmap && <Heatmap cells={buildHeatmap(habit, today, 365)} colorHex={palette.main} />}
    </article>
  )
}