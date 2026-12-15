import { Link } from 'react-router-dom';
import { useAppSelector } from '@/shared/hooks';
import type { NotificationsState } from '../../model/notificationsSlice';
import { selectUnreadCount } from '../../model/selectors';

type State = { notifications: NotificationsState };

/** Small widget the app shell can place in its header. */
export function NotificationBell() {
  const unread = useAppSelector<State, number>(selectUnreadCount);
  return (
    <Link to="/notifications" className="bell" aria-label={`Notifications, ${unread} unread`}>
      🔔{unread > 0 ? <span className="bell-count">{unread}</span> : null}
    </Link>
  );
}
