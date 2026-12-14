import { createSelector } from '@reduxjs/toolkit';

export const selectNotifications = (state) => state.notifications.items;

export const selectUnreadCount = createSelector(
  [selectNotifications],
  (items) => items.filter((n) => !n.read).length,
);

export const selectToasts = createSelector(
  [selectNotifications, (state) => state.notifications.toastIds],
  (items, ids) => items.filter((n) => ids.includes(n.id)),
);
