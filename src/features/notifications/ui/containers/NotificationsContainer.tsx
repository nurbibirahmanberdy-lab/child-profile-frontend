import { useAppDispatch, useAppSelector } from '@/shared/hooks';
import { Button, Card } from '@/shared/ui';
import { allNotificationsRead, notificationDismissed, notificationRead, notificationsCleared, type AppNotification, type NotificationsState } from '../../model/notificationsSlice';
import { selectNotifications } from '../../model/selectors';
import { NotificationList } from '../presenters/NotificationList';

type State = { notifications: NotificationsState };

export function NotificationsContainer() {
  const dispatch = useAppDispatch();
  const items = useAppSelector<State, AppNotification[]>(selectNotifications);

  return (
    <>
      <h1 className="page-title">Notifications</h1>
      <Card
        actions={
          <div className="row">
            <Button variant="secondary" onClick={() => dispatch(allNotificationsRead())}>
              Mark all read
            </Button>
            <Button variant="secondary" onClick={() => dispatch(notificationsCleared())}>
              Clear all
            </Button>
          </div>
        }
      >
        <NotificationList items={items} onRead={(id) => dispatch(notificationRead(id))} onDismiss={(id) => dispatch(notificationDismissed(id))} />
      </Card>
    </>
  );
}
