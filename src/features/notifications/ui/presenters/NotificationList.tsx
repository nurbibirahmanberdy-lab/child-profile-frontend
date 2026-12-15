import { Badge, Button } from '@/shared/ui';
import { formatTime } from '@/shared/lib';
import type { AppNotification } from '../../model/notificationsSlice';

interface NotificationListProps {
  items: AppNotification[];
  onRead: (id: string) => void;
  onDismiss: (id: string) => void;
}

const TONE = { info: 'info', success: 'success', error: 'danger' } as const;

export function NotificationList({ items, onRead, onDismiss }: NotificationListProps) {
  if (items.length === 0) return <p className="muted">You are all caught up.</p>;
  return (
    <ul className="notification-list">
      {items.map((n) => (
        <li key={n.id} className={n.read ? 'notification read' : 'notification'}>
          <Badge tone={TONE[n.level]}>{n.level}</Badge>
          <span className="notification-message">{n.message}</span>
          <span className="muted small">{formatTime(n.createdAt)}</span>
          {!n.read ? (
            <Button variant="ghost" onClick={() => onRead(n.id)}>
              Mark read
            </Button>
          ) : null}
          <Button variant="ghost" onClick={() => onDismiss(n.id)} aria-label="Dismiss notification">
            ✕
          </Button>
        </li>
      ))}
    </ul>
  );
}
