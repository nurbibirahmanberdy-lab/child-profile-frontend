import { BarChart, Card, LineChart } from '@/shared/ui';
import { formatPercent } from '@/shared/lib';
import type { Analytics } from '../../model/types';
import { StatCard } from './StatCard';

export function AnalyticsView({ data }: { data: Analytics }) {
  return (
    <>
      <p className="muted small">Demo data: synthetic pseudonymised cases and a stand-in model. Not for clinical use.</p>
      <div className="grid grid-4">
        <StatCard label="Child cases" value={data.summary.total} />
        <StatCard label="Reviewed by specialist" value={data.summary.reviewed} hint={formatPercent(data.summary.reviewRate)} />
        <StatCard label="Flagged for follow-up" value={data.summary.flagged} hint="high estimated risk, not yet reviewed" />
        <StatCard label="Cohorts" value={data.byCohort.length} />
      </div>
      <div className="grid grid-3">
        <Card title="Mean developmental profile (fused index)">
          <BarChart data={data.domainProfile} title="Mean fused index per developmental domain" />
        </Card>
        <Card title="Data modality coverage">
          <BarChart data={data.modalityCoverage} title="Cases per data modality" />
        </Card>
        <Card title="Pipeline status">
          <BarChart data={data.byStatus} title="Cases by pipeline status" />
        </Card>
      </div>
      <div className="grid grid-3">
        <Card title="Reviewed, last 7 days">
          <LineChart data={data.reviewedPerDay} title="Cases reviewed per day" />
        </Card>
        <Card title="Cases by cohort">
          <BarChart data={data.byCohort} title="Cases by cohort" />
        </Card>
      </div>
    </>
  );
}
