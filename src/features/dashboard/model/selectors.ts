import type { DashboardState } from './dashboardSlice';

type WithDashboard = { dashboard: DashboardState };

export const selectAnalytics = (state: WithDashboard) => state.dashboard.data;
export const selectDashboardStatus = (state: WithDashboard) => state.dashboard.status;
export const selectDashboardError = (state: WithDashboard) => state.dashboard.error;
