import { configureStore } from '@reduxjs/toolkit';
import { authSlice } from './slices/authSlice';
import { healthSlice } from './slices/healthSlice';
import { medicationSlice } from './slices/medicationSlice';
import { businessSlice } from './slices/businessSlice';
import { uiSlice } from './slices/uiSlice';

export const store = configureStore({
  reducer: {
    auth: authSlice.reducer,
    health: healthSlice.reducer,
    medication: medicationSlice.reducer,
    business: businessSlice.reducer,
    ui: uiSlice.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
      },
    }),
  devTools: process.env.NODE_ENV !== 'production',
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// Typed hooks for use throughout the app
export { useAppDispatch, useAppSelector } from '../hooks/redux';

export default store;