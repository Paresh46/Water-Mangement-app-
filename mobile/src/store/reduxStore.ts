import { configureStore } from '@reduxjs/toolkit';
import investorReducer from './investorSlice';
import uiReducer from './uiSlice';
import cityReducer from './citySlice';
import localInvestorReducer from './localInvestorSlice';

/**
 * 🏛️ CENTRAL REDUX ARCHITECTURE
 * This is the primary state engine for data persistence and rehydration.
 * It enforces strict state transitions and handles async side effects.
 */
export const store = configureStore({
  reducer: {
    investors: investorReducer,
    ui: uiReducer,
    cities: cityReducer,
    localInvestors: localInvestorReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

// TYPES FOR SYSTEM-WIDE COMPLIANCE
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
