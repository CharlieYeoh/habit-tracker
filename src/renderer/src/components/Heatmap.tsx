import type { DateKey } from '../../../core/types'

interface HeatmapCell {
  readonly date: DateKey
  readonly heat: number // 0..1
}

interface HeatmapProps {
  readonly cells: readonly HeatmapCell[]
  readonly colorHex: string
  readonly size?: number // cell size in px (default 10)
  readonly rows?: number // number of rows; 1 = single horizontal strip (default 7)
}

function hexToRgb(hex: string): { readonly r: number; readonly g: number; readonly b: number } {
  const c = hex.startsWith('#') ? hex.slice(1) : hex
  return {
    r: parseInt(c.slice(0, 2), 16),
    g: parseInt(c.slice(2, 4), 16),
    b: parseInt(c.slice(4, 6), 16)
  }
}

export function Heatmap({
  cells,
  colorHex,
  size = 10,
  rows = 7
}: HeatmapProps): React.JSX.Element {
  const { r, g, b } = hexToRgb(colorHex)
  const gap = 4

  return (
    <div
      className="heatmap"
      role="img"
      aria-label="Combined habit heatmap"
      style={{
        display: 'grid',
        gridTemplateRows: `repeat(${rows}, ${size}px)`,
        gridAutoFlow: 'column',
        gridAutoColumns: `${size}px`,
        gap,
        overflowX: 'auto',
        paddingBottom: 4
      }}
    >
      {cells.map((cell) => {
        const done = cell.heat >= 1
        const intensity = done ? 1 : cell.heat <= 0 ? 0.10 : 0.15 + 0.85 * cell.heat
        const bg = cell.heat <= 0 ? '#f3f4f6' : `rgba(${r},${g},${b},${intensity})`
        return (
          <div
            key={cell.date}
            className="heatmap-cell"
            title={`${cell.date}: ${(cell.heat * 100).toFixed(0)}% complete`}
            style={{
              width: size,
              height: size,
              borderRadius: 2,
              backgroundColor: bg,
              opacity: done ? 1 : undefined
            }}
          />
        )
      })}
    </div>
  )
}
