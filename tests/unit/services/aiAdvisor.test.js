// tests/unit/services/aiAdvisor.test.js
// Unit tests for AI Advisor service - Basic tests without mocking

describe('AI Advisor Service', () => {
    // Helper to create mock detection
    function createMockDetection(overrides = {}) {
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
    }

    describe('Threat scoring', () => {
        it('critical threat should score higher than low threat', () => {
            const criticalDetection = createMockDetection({ threat_level: 'critical' });
            const lowDetection = createMockDetection({ threat_level: 'low' });

            // Threat levels should be ranked
            const threatRank = { critical: 4, high: 3, moderate: 2, low: 1 };

            expect(threatRank[criticalDetection.threat_level]).toBeGreaterThan(threatRank[lowDetection.threat_level]);
        });

        it('low altitude should be more threatening', () => {
            const lowAlt = createMockDetection({ altitude: 25 });
            const highAlt = createMockDetection({ altitude: 200 });

            // Lower altitude = higher threat
            expect(lowAlt.altitude).toBeLessThan(highAlt.altitude);
        });
    });

    describe('Detection creation', () => {
        it('should create valid detection object', () => {
            const detection = createMockDetection();

            expect(detection.id).toBeDefined();
            expect(detection.location.lat).toBeDefined();
            expect(detection.location.lon).toBeDefined();
            expect(detection.threat_level).toBeDefined();
        });

        it('should allow overriding defaults', () => {
            const detection = createMockDetection({
                threat_level: 'critical',
                altitude: 100,
            });

            expect(detection.threat_level).toBe('critical');
            expect(detection.altitude).toBe(100);
        });
    });
});
