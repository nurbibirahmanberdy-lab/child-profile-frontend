import { Card } from '@/shared/ui';

export function StatCard({ label, value, hint }: { label: string; value: string | number; hint?: string }) {
  return (
    <Card className="stat-card">
      <p className="muted small">{label}</p>
      <p className="stat-value">{value}</p>
      {hint ? <p className="muted small">{hint}</p> : null}
    </Card>
  );
}
