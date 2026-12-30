import type { HeatmapCell } from '../../../core/types'

interface HeatmapProps {
  readonly cells: readonly HeatmapCell[]
  readonly colorHex: string
}

export function Heatmap({ cells, colorHex }: HeatmapProps): React.JSX.Element {
  return (
    <div className="heatmap" role="img" aria-label="Yearly habit heatmap">
      {cells.map((cell) => {
        const bg = cell.completed ? colorHex : cell.scheduled ? '#e5e7eb' : '#f3f4f6'
        return (
          <div
            key={cell.date}
            className="heatmap-cell"
            title={`${cell.date}: ${cell.completed ? 'Done' : 'Missed'}`}
            style={{ backgroundColor: bg }}
          />
        )
      })}
    </div>
  )
}