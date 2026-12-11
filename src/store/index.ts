import { configureStore } from '@reduxjs/toolkit';
import { presentationWithHistory } from './slices/history';

export const store = configureStore({
  reducer: {
    presentation: presentationWithHistory,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
