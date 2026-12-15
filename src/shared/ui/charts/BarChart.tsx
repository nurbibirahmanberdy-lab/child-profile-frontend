export interface ChartDatum {
  label: string;
  value: number;
}

interface BarChartProps {
  data: ChartDatum[];
  title: string;
  height?: number;
}

/** Dependency-free accessible SVG bar chart. */
export function BarChart({ data, title, height = 200 }: BarChartProps) {
  const width = 360;
  const padding = { top: 16, right: 12, bottom: 32, left: 28 };
  const max = Math.max(1, ...data.map((d) => d.value));
  const innerW = width - padding.left - padding.right;
  const innerH = height - padding.top - padding.bottom;
  const slot = data.length > 0 ? innerW / data.length : innerW;
  const barW = Math.min(48, slot * 0.6);

  return (
    <svg className="chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`${title}: ${data.map((d) => `${d.label} ${d.value}`).join(', ')}`}>
      <line x1={padding.left} y1={padding.top + innerH} x2={width - padding.right} y2={padding.top + innerH} className="chart-axis" />
      {data.map((d, i) => {
        const h = (d.value / max) * innerH;
        const x = padding.left + i * slot + (slot - barW) / 2;
        const y = padding.top + innerH - h;
        return (
          <g key={d.label}>
            <rect x={x} y={y} width={barW} height={h} rx={4} className="chart-bar" />
            <text x={x + barW / 2} y={y - 4} textAnchor="middle" className="chart-value">
              {d.value}
            </text>
            <text x={x + barW / 2} y={height - 10} textAnchor="middle" className="chart-label">
              {d.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
