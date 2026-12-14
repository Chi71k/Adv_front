import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  allNotificationsRead,
  notificationRead,
  toastDismissed,
} from '../model/notificationsSlice';
import { selectNotifications, selectToasts, selectUnreadCount } from '../model/selectors';

export function useNotifications() {
  const dispatch = useDispatch();
  return {
    items: useSelector(selectNotifications),
    unreadCount: useSelector(selectUnreadCount),
    markRead: useCallback((id) => dispatch(notificationRead(id)), [dispatch]),
    markAllRead: useCallback(() => dispatch(allNotificationsRead()), [dispatch]),
  };
}

export function useToasts() {
  const dispatch = useDispatch();
  return {
    toasts: useSelector(selectToasts),
    dismiss: useCallback((id) => dispatch(toastDismissed(id)), [dispatch]),
  };
}
