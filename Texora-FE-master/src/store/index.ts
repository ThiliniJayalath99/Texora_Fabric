import { configureStore } from '@reduxjs/toolkit';
import userReducer from './userSlice';
import notificationReducer from './notificationSlice';
import feedbackReducer from './feedbackSlice';
import recommendationsReducer from './recommendationSlice';

export const store = configureStore({
  reducer: {
    user: userReducer,
    notification: notificationReducer,
    feedback: feedbackReducer,
    recommendations: recommendationsReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
