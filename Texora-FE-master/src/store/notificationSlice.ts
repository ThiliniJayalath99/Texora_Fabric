import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface NotificationState {
  message: string | null;
  type: 'success' | 'error' | 'info' | null;
  id: number;
  visible: boolean;
}

let nextNotificationId = 0;

const initialState: NotificationState = {
  message: null,
  type: null,
  id: -1,
  visible: false,
};

const notificationSlice = createSlice({
  name: 'notification',
  initialState,
  reducers: {
    showNotification: (state, action: PayloadAction<{ message: string; type: 'success' | 'error' | 'info' }>) => {
      state.message = action.payload.message;
      state.type = action.payload.type;
      state.id = nextNotificationId++;
      state.visible = true;
    },
    hideNotification: (state) => {
      state.visible = false;
      state.message = null;
      state.type = null;
    },
  },
});

export const { showNotification, hideNotification } = notificationSlice.actions;
export default notificationSlice.reducer;
