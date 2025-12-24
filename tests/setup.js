// tests/setup.js
// Jest test setup file

// Increase timeout for async tests
jest.setTimeout(15000);

// Global test utilities
global.testUtils = {
    /**
     * Generate a mock detection object
     */
    createMockDetection(overrides = {}) {
        return {
            id: `TEST-${Date.now()}`,
            timestamp: new Date().toISOString(),
            station: 'ALPHA-01',
            classification: {
                type: 'quadcopter',
                model: 'Test Drone',
                confidence: 0.85,
            },
            threat_level: 'moderate',
            location: {
                lat: 51.128,
                lon: 71.43,
            },
            velocity: {
                speed: 10,
                heading: 180,
            },
            altitude: 50,
            detection_methods: ['visual', 'rf'],
            status: 'active',
            trail: [{ lat: 51.128, lon: 71.43 }],
            ...overrides,
        };
    },

    /**
     * Generate a mock user object
     */
    createMockUser(overrides = {}) {
        return {
            id: 1,
            email: 'test@example.com',
            name: 'Test User',
            role: 'operator',
            ...overrides,
        };
    },

    /**
     * Wait for a specified time
     */
    wait(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    },
};

// Cleanup handlers
afterEach(() => {
    jest.clearAllMocks();
});
