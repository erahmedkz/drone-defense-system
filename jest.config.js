// jest.config.js
// Jest configuration for backend tests

export default {
    // Test environment
    testEnvironment: 'node',

    // Transform configuration - bypass for native ESM
    transform: {},

    // Test file patterns
    testMatch: [
        '**/tests/**/*.test.js',
        '**/tests/**/*.spec.js',
    ],

    // Module file extensions
    moduleFileExtensions: ['js', 'mjs', 'json'],

    // Setup files
    setupFilesAfterEnv: ['./tests/setup.js'],

    // Test timeout
    testTimeout: 15000,

    // Verbose output
    verbose: true,

    // Force exit after tests
    forceExit: true,

    // Ignore patterns
    testPathIgnorePatterns: ['/node_modules/', '/dist/'],
};
