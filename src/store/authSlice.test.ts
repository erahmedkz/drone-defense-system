// src/store/authSlice.test.ts
// Unit tests for auth Redux slice

import { describe, it, expect } from 'vitest';
import authReducer, { loginSuccess, logout } from './authSlice';
import type { AuthState } from './authSlice';

describe('Auth Slice', () => {
    const initialState: AuthState = {
        isAuthenticated: false,
        user: null,
        token: null,
    };

    describe('loginSuccess', () => {
        it('should set authentication state', () => {
            const user = {
                id: 1,
                email: 'test@example.com',
                name: 'Test User',
                role: 'operator',
            };
            const token = 'jwt-token-123';

            const newState = authReducer(initialState, loginSuccess({ user, token }));

            expect(newState.isAuthenticated).toBe(true);
            expect(newState.user).toEqual(user);
            expect(newState.token).toBe(token);
        });
    });

    describe('logout', () => {
        it('should clear authentication state', () => {
            const authenticatedState: AuthState = {
                isAuthenticated: true,
                user: {
                    id: 1,
                    email: 'test@example.com',
                    name: 'Test',
                    role: 'operator',
                },
                token: 'some-token',
            };

            const newState = authReducer(authenticatedState, logout());

            expect(newState.isAuthenticated).toBe(false);
            expect(newState.user).toBeNull();
            expect(newState.token).toBeNull();
        });
    });
});
