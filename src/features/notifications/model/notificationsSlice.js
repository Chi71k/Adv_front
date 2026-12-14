// Notifications do not call any other feature. They only LISTEN to actions:
// extraReducers react to thunks exported from the public API of `cases`.
// Trade-off: notifications know the action types of cases (one-way, read-only dependency),
// but cases know nothing about notifications.
import { createSlice } from '@reduxjs/toolkit';
import { CASE_STATUS } from '@/shared/lib/constants';
import { formatScore } from '@/shared/lib/format';
import { changeCaseStatus, createCase } from '@/features/cases';

const MAX_ITEMS = 50;

/** Pure builder: id = thunk requestId, time = server timestamp (no Date.now()/random in reducer). */
const buildNotification = (action, fields) => ({
  id: action.meta.requestId,
  caseId: action.payload.id,
  createdAt: action.payload.updatedAt ?? action.payload.createdAt,
  read: false,
  ...fields,
});

const initialState = { items: [], toastIds: [] };

function push(state, notification) {
  state.items.unshift(notification);
  state.items = state.items.slice(0, MAX_ITEMS);
  state.toastIds.push(notification.id);
}

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    notificationRead: (state, action) => {
      const item = state.items.find((n) => n.id === action.payload);
      if (item) item.read = true;
    },
    allNotificationsRead: (state) => {
      state.items.forEach((n) => {
        n.read = true;
      });
    },
    toastDismissed: (state, action) => {
      state.toastIds = state.toastIds.filter((id) => id !== action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createCase.fulfilled, (state, action) => {
        push(
          state,
          buildNotification(action, {
            severity: 'warning',
            title: 'New case auto-created',
            message: `${action.payload.host} scored ${formatScore(action.payload.riskScore)}`,
          }),
        );
      })
      .addCase(changeCaseStatus.fulfilled, (state, action) => {
        if (action.payload.status !== CASE_STATUS.CONFIRMED_FRAUD) return;
        push(
          state,
          buildNotification(action, {
            severity: 'danger',
            title: 'Fraud confirmed',
            message: `${action.payload.host} marked as fraudulent`,
          }),
        );
      });
  },
});

export const { notificationRead, allNotificationsRead, toastDismissed } =
  notificationsSlice.actions;
export default notificationsSlice.reducer;
