import { notificationsAdapter, type NotificationsState } from './notificationsSlice';

type WithNotifications = { notifications: NotificationsState };

const selectors = notificationsAdapter.getSelectors((state: WithNotifications) => state.notifications);

export const selectNotifications = selectors.selectAll;
export const selectUnreadCount = (state: WithNotifications) => selectors.selectAll(state).filter((n) => !n.read).length;
