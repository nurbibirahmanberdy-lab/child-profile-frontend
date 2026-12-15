import type { ChartDatum } from './BarChart';

interface LineChartProps {
  data: ChartDatum[];
  title: string;
  height?: number;
}

/** Dependency-free accessible SVG line chart. */
export function LineChart({ data, title, height = 200 }: LineChartProps) {
  const width = 360;
  const padding = { top: 16, right: 16, bottom: 32, left: 28 };
  const max = Math.max(1, ...data.map((d) => d.value));
  const innerW = width - padding.left - padding.right;
  const innerH = height - padding.top - padding.bottom;
  const step = data.length > 1 ? innerW / (data.length - 1) : 0;
  const points = data.map((d, i) => ({
    x: padding.left + i * step,
    y: padding.top + innerH - (d.value / max) * innerH,
    ...d,
  }));
  const path = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  return (
    <svg className="chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`${title}: ${data.map((d) => `${d.label} ${d.value}`).join(', ')}`}>
      <line x1={padding.left} y1={padding.top + innerH} x2={width - padding.right} y2={padding.top + innerH} className="chart-axis" />
      <path d={path} className="chart-line" fill="none" />
      {points.map((p) => (
        <g key={p.label}>
          <circle cx={p.x} cy={p.y} r={4} className="chart-dot" />
          <text x={p.x} y={p.y - 8} textAnchor="middle" className="chart-value">
            {p.value}
          </text>
          <text x={p.x} y={height - 10} textAnchor="middle" className="chart-label">
            {p.label}
          </text>
        </g>
      ))}
    </svg>
  );
}
