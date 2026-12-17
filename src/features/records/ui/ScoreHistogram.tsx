import { memo } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { countRender } from '@/shared/lib';

interface ScoreHistogramProps {
  data: { label: string; value: number }[];
}

export const ScoreHistogram = memo(function ScoreHistogram({ data }: ScoreHistogramProps) {
  countRender('chart');
  return (
    <div className="histogram" role="img" aria-label="Histogram of the fused developmental index">
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="label" fontSize={11} />
          <YAxis allowDecimals={false} fontSize={11} width={36} />
          <Tooltip />
          <Bar dataKey="value" fill="var(--chart)" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
});
