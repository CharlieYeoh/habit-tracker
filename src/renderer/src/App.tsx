import { useEffect, useState } from 'react'
import { getTodayKey } from '../../core/dates'
import type {
  DateKey,
  Habit,
  HabitColor,
  HabitId,
  HabitStore,
  TargetFrequency
} from '../../core/types'
import { TodayTab } from './components/TodayTab'
import { StatsTab } from './components/StatsTab'

const TABS = ['Today', 'Stats'] as const
type Tab = (typeof TABS)[number]

const EMPTY_STORE: HabitStore = { version: 1, habits: [] }

function App(): React.JSX.Element {
  const [store, setStore] = useState<HabitStore>(EMPTY_STORE)
  const [loaded, setLoaded] = useState(false)
  const [tab, setTab] = useState<Tab>('Today')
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

  async function handleAdd(payload: {
    readonly name: string
    readonly color: HabitColor
    readonly frequency: TargetFrequency
  }): Promise<void> {
    const newHabit: Habit = {
      id: `h-${Date.now()}` as HabitId,
      name: payload.name,
      color: payload.color,
      frequency: payload.frequency,
      reminder: { enabled: false },
      createdAt: today,
      completedDates: []
    }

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
        <div className="tabs">
          {TABS.map((t) => (
            <button
              key={t}
              type="button"
              className={`tab-button ${tab === t ? 'tab-active' : ''}`}
              onClick={() => setTab(t)}
            >
              {t}
            </button>
          ))}
        </div>
      </header>

      {statusMessage && <p className="status-banner">{statusMessage}</p>}

      {!loaded ? (
        <p className="empty-state">Loading habits...</p>
      ) : tab === 'Today' ? (
        <TodayTab
          habits={store.habits}
          today={today}
          onToggleDate={(id, d) => void handleToggleDate(id, d)}
          onAdd={handleAdd}
        />
      ) : (
        <StatsTab
          habits={store.habits}
          today={today}
          onDelete={(id) => void handleDelete(id)}
        />
      )}

      {tab === 'Stats' && (
        <div className="header-actions">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => void handleExport()}
          >
            Export JSON
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => void handleImport()}
          >
            Import JSON
          </button>
        </div>
      )}
    </main>
  )
}

export default App
