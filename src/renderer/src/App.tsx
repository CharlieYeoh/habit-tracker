import { useEffect, useState } from 'react'
import { getTodayKey } from '../../core/dates'
import type { DateKey, Habit, HabitColor, HabitId, HabitStore, TargetFrequency } from '../../core/types'
import { HABIT_COLOR_HEX, HABIT_COLOR_LIST } from './colors'
import { HabitCard } from './components/HabitCard'

const EMPTY_STORE: HabitStore = { version: 1, habits: [] }

function App(): React.JSX.Element {
  const [store, setStore] = useState<HabitStore>(EMPTY_STORE)
  const [loaded, setLoaded] = useState(false)
  const [name, setName] = useState('')
  const [color, setColor] = useState<HabitColor>('mint')
  const [frequencyKind, setFrequencyKind] = useState<'daily' | 'weekly'>('daily')
  const [timesPerWeek, setTimesPerWeek] = useState<1 | 2 | 3 | 4 | 5 | 6 | 7>(3)
  const [statusMessage, setStatusMessage] = useState<string | null>(null)

  const today = getTodayKey()

  useEffect(() => {
    void window.habitApi.load().then((data) => {
      setStore(data)
      setLoaded(true)
    })
  }, [])

  async function persist(next: HabitStore): Promise<void> {
    setStore(next)
    await window.habitApi.save(next)
  }

  async function handleAddHabit(e: React.FormEvent): Promise<void> {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return

    const frequency: TargetFrequency =
      frequencyKind === 'daily'
        ? { kind: 'daily' }
        : { kind: 'weekly', timesPerWeek }

    const newHabit: Habit = {
      id: `h-${Date.now()}` as HabitId,
      name: trimmed,
      color,
      frequency,
      reminder: { enabled: false },
      createdAt: today,
      completedDates: []
    }

    setName('')
    setStatusMessage(null)
    await persist({ version: 1, habits: [...store.habits, newHabit] })
  }

  async function handleToggleDate(habitId: HabitId, date: DateKey): Promise<void> {
    const nextHabits = store.habits.map((habit) => {
      if (habit.id !== habitId) return habit
      const exists = habit.completedDates.includes(date)
      const completedDates = exists
        ? habit.completedDates.filter((d) => d !== date)
        : [...habit.completedDates, date]
      return { ...habit, completedDates }
    })
    await persist({ version: 1, habits: nextHabits })
  }

  async function handleDelete(habitId: HabitId): Promise<void> {
    const nextHabits = store.habits.filter((h) => h.id !== habitId)
    await persist({ version: 1, habits: nextHabits })
  }

  async function handleExport(): Promise<void> {
    const exported = await window.habitApi.exportJson(store)
    setStatusMessage(exported ? 'Exported habits JSON.' : null)
  }

  async function handleImport(): Promise<void> {
    const result = await window.habitApi.importJson()
    if (result.ok) {
      setStore(result.store)
      setStatusMessage('Imported habits JSON.')
    } else if (result.reason === 'invalid') {
      setStatusMessage(`Import rejected: ${result.message ?? 'Invalid file'}`)
    }
  }

  return (
    <main className="app-shell">
      <header className="app-header">
        <div>
          <h1>Habit Tracker</h1>
          <p className="subtitle">Today: {today}</p>
        </div>
        <div className="header-actions">
          <button type="button" className="btn-secondary" onClick={() => void handleExport()}>
            Export JSON
          </button>
          <button type="button" className="btn-secondary" onClick={() => void handleImport()}>
            Import JSON
          </button>
        </div>
      </header>

      {statusMessage && <p className="status-banner">{statusMessage}</p>}

      <form className="add-form" onSubmit={(e) => void handleAddHabit(e)}>
        <input
          type="text"
          className="text-input"
          placeholder="New habit (e.g. Read 20 min)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={80}
        />

        <div className="color-picker" role="group" aria-label="Habit color">
          {HABIT_COLOR_LIST.map((c) => (
            <button
              key={c}
              type="button"
              className={`color-dot ${color === c ? 'color-dot-active' : ''}`}
              style={{ backgroundColor: HABIT_COLOR_HEX[c].main }}
              onClick={() => setColor(c)}
              aria-label={c}
            />
          ))}
        </div>

        <select
          className="select-input"
          value={frequencyKind}
          onChange={(e) => setFrequencyKind(e.target.value === 'weekly' ? 'weekly' : 'daily')}
          aria-label="Frequency"
        >
          <option value="daily">Daily</option>
          <option value="weekly">Weekly</option>
        </select>

        {frequencyKind === 'weekly' && (
          <select
            className="select-input"
            value={timesPerWeek}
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
          </select>
        )}

        <button type="submit" className="btn-primary">
          Add Habit
        </button>
      </form>

      {!loaded ? (
        <p className="empty-state">Loading habits...</p>
      ) : store.habits.length === 0 ? (
        <p className="empty-state">No habits yet. Add your first one above!</p>
      ) : (
        <section className="habit-list">
          {store.habits.map((habit) => (
            <HabitCard
              key={habit.id}
              habit={habit}
              today={today}
              onToggleDate={(id, d) => void handleToggleDate(id, d)}
              onDelete={(id) => void handleDelete(id)}
            />
          ))}
        </section>
      )}
    </main>
  )
}

export default App