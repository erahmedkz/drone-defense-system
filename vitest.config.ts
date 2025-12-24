// vitest.config.ts
// Vitest configuration - uses standard vite internally

import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
    plugins: [react()],

    test: {
        // Test environment
        environment: 'jsdom',

        // Global test APIs
        globals: true,

        // Setup files
        setupFiles: ['./src/tests/setup.ts'],

        // Test file patterns
        include: ['src/**/*.{test,spec}.{ts,tsx}'],

        // Exclude patterns
        exclude: ['node_modules', 'dist', 'tests/**'],

        // Coverage
        coverage: {
            provider: 'v8',
            reporter: ['text', 'json', 'html'],
            reportsDirectory: './coverage/frontend',
        },

        // Reporters
        reporters: ['verbose'],

        // Timeout
        testTimeout: 10000,
    },
});
