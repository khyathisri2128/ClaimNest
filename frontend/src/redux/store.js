import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import claimReducer from './claimSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    claims: claimReducer,
  },
});

export default store;
