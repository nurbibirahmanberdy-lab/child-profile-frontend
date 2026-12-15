import { useAppDispatch, useAppSelector, useLoadOnMount } from '@/shared/hooks';
import { StatusView } from '@/shared/ui';
import { fetchAnalytics, type DashboardState } from '../../model/dashboardSlice';
import { selectAnalytics, selectDashboardError, selectDashboardStatus } from '../../model/selectors';
import type { Analytics } from '../../model/types';
import { AnalyticsView } from '../presenters/AnalyticsView';

type State = { dashboard: DashboardState };

export function DashboardContainer() {
  const dispatch = useAppDispatch();
  const data = useAppSelector<State, Analytics | null>(selectAnalytics);
  const status = useAppSelector<State, DashboardState['status']>(selectDashboardStatus);
  const error = useAppSelector<State, string | null>(selectDashboardError);

  useLoadOnMount((d) => d(fetchAnalytics()));

  return (
    <>
      <h1 className="page-title">Dashboard</h1>
      <StatusView status={status} error={error} isEmpty={data === null} onRetry={() => void dispatch(fetchAnalytics())}>
        {data ? <AnalyticsView data={data} /> : null}
      </StatusView>
    </>
  );
}
