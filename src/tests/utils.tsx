// src/tests/utils.tsx
// Test utilities for React Testing Library

import React, { type ReactElement } from 'react';
import { render, type RenderOptions } from '@testing-library/react';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { store } from '../store';

/**
 * Custom render function with Redux Provider and Router
 */
export function renderWithProviders(
    ui: ReactElement,
    options?: Omit<RenderOptions, 'wrapper'>
) {
    function Wrapper({ children }: { children: React.ReactNode }) {
        return (
            <Provider store={store}>
                <BrowserRouter>{children}</BrowserRouter>
            </Provider>
        );
    }

    return {
        store,
        ...render(ui, { wrapper: Wrapper, ...options }),
    };
}

/**
 * Create mock authenticated state
 */
export function createAuthenticatedState() {
    return {
        auth: {
            isAuthenticated: true,
            user: {
                id: 1,
                email: 'test@example.com',
                name: 'Test User',
                role: 'operator' as const,
            },
            token: 'mock-jwt-token',
        },
    };
}

// Re-export everything from testing-library
export * from '@testing-library/react';
export { default as userEvent } from '@testing-library/user-event';
