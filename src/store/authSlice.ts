// src/store/authSlice.ts

import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

export interface User {
  id: number;
  email: string;
  name: string | null;
  role: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  token: string | null;
}

const DEFAULT_STATE: AuthState = {
  isAuthenticated: false,
  user: null,
  token: null,
};

const STORAGE_KEY = 'dds_auth_v2';
const TOKEN_KEY = 'dds_auth_token';

function loadInitialState(): AuthState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const token = window.localStorage.getItem(TOKEN_KEY);
    if (!raw || !token) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as AuthState;
    return { ...DEFAULT_STATE, ...parsed, token };
  } catch (e) {
    return DEFAULT_STATE;
  }
}

const authSlice = createSlice({
  name: 'auth',
  initialState: loadInitialState(),
  reducers: {
    loginSuccess(state, action: PayloadAction<{ user: User; token: string }>) {
      state.isAuthenticated = true;
      state.user = action.payload.user;
      state.token = action.payload.token;
      // Persist to localStorage
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
          isAuthenticated: true,
          user: action.payload.user,
        }));
        window.localStorage.setItem(TOKEN_KEY, action.payload.token);
      }
    },
    logout(state) {
      state.isAuthenticated = false;
      state.user = null;
      state.token = null;
      // Clear localStorage
      if (typeof window !== 'undefined') {
        window.localStorage.removeItem(STORAGE_KEY);
        window.localStorage.removeItem(TOKEN_KEY);
      }
    },
    updateUser(state, action: PayloadAction<Partial<User>>) {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
        // Update localStorage
        if (typeof window !== 'undefined') {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
            isAuthenticated: state.isAuthenticated,
            user: state.user,
          }));
        }
      }
    },
    // Allow restoring state from persistent storage if needed
    setAuthState(_state, action: PayloadAction<AuthState>) {
      return action.payload;
    },
  },
});

export const { loginSuccess, logout, updateUser, setAuthState } = authSlice.actions;
export const AUTH_STORAGE_KEY = STORAGE_KEY;

export default authSlice.reducer;
