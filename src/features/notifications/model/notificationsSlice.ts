import { createEntityAdapter, createSlice, nanoid, type PayloadAction } from '@reduxjs/toolkit';

export type NotificationLevel = 'info' | 'success' | 'error';

export interface AppNotification {
  id: string;
  level: NotificationLevel;
  message: string;
  createdAt: string;
  read: boolean;
}

const MAX_NOTIFICATIONS = 50;

export const notificationsAdapter = createEntityAdapter<AppNotification>({
  sortComparer: (a, b) => b.createdAt.localeCompare(a.createdAt),
});

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState: notificationsAdapter.getInitialState(),
  reducers: {
    /** The public "event" other parts of the app dispatch to notify the user. */
    notificationAdded: {
      reducer(state, action: PayloadAction<AppNotification>) {
        notificationsAdapter.addOne(state, action.payload);
        const overflow = state.ids.slice(MAX_NOTIFICATIONS);
        if (overflow.length > 0) notificationsAdapter.removeMany(state, overflow);
      },
      prepare(input: { level: NotificationLevel; message: string }) {
        return { payload: { id: nanoid(), createdAt: new Date().toISOString(), read: false, ...input } };
      },
    },
    notificationRead: (state, action: PayloadAction<string>) => {
      notificationsAdapter.updateOne(state, { id: action.payload, changes: { read: true } });
    },
    allNotificationsRead: (state) => {
      notificationsAdapter.updateMany(
        state,
        state.ids.map((id) => ({ id, changes: { read: true } })),
      );
    },
    notificationDismissed: (state, action: PayloadAction<string>) => {
      notificationsAdapter.removeOne(state, action.payload);
    },
    notificationsCleared: (state) => {
      notificationsAdapter.removeAll(state);
    },
  },
});

export const { notificationAdded, notificationRead, allNotificationsRead, notificationDismissed, notificationsCleared } = notificationsSlice.actions;
export const notificationsReducer = notificationsSlice.reducer;
export type NotificationsState = ReturnType<typeof notificationsReducer>;
