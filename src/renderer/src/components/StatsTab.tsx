import { addDays, getDateRange } from '../../../core/dates'
import { aggregateDailyHeat, computeHabitStats } from '../../../core/stats'
import type { DateKey, Habit, HabitId } from '../../../core/types'
import { HABIT_COLOR_HEX } from '../colors'
import { Heatmap } from './Heatmap'
import { AnimatedDangerButton } from './ui/AnimatedDangerButton'

interface StatsTabProps {
  readonly habits: readonly Habit[]
  readonly today: DateKey
  readonly onDelete: (habitId: HabitId) => void
}

export function StatsTab({
  habits,
  today,
  onDelete
}: StatsTabProps): React.JSX.Element {
  // Last 365 days ending on today.
  const heatDays = getDateRange(addDays(today, -364), today)

  if (habits.length === 0) {
    return (
      <section className="stats-tab">
        <h2 className="section-title">Stats</h2>
        <p className="empty-state">No habits yet. Add one on the Today tab.</p>
      </section>
    )
  }

  return (
    <section className="stats-tab">
      <h2 className="section-title">Stats</h2>
      <div className="stats-list">
        {habits.map((habit) => {
          const stats = computeHabitStats(habit, today)
          const palette = HABIT_COLOR_HEX[habit.color]
          return (
            <article
              key={habit.id}
              className="stat-card"
              style={{ borderLeftColor: palette.main }}
            >
              <div className="stat-header">
                <span className="stat-name">{habit.name}</span>
                <AnimatedDangerButton
                  onClick={() => onDelete(habit.id)}
                  aria-label={`Delete ${habit.name}`}
                >
                  ✕
                </AnimatedDangerButton>
              </div>
              <div className="stat-meta">
                <span>🔥 {stats.currentStreak}d streak</span>
                <span>🏆 {stats.longestStreak}d best</span>
                <span>📊 {stats.completionRateThisMonth}% this month</span>
              </div>
            </article>
          )
        })}
      </div>

      <h2 className="section-title">Yearly progress</h2>
      <p className="heatmap-note">
        Darker = more scheduled habits completed that day.
      </p>
      <Heatmap
        cells={heatDays.map((date) => ({
          date,
          heat: aggregateDailyHeat(habits, date).heat
        }))}
        colorHex="#6366f1"
      />
    </section>
  )
}
