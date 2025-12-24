// tests/runner.js
// Simple test runner for ES modules

import { parseAcousticData, parseRFData, parseRadarData } from '../server/gateway/sensorParser.js';
import { generateToken, verifyToken } from '../server/auth/authMiddleware.js';

let passed = 0;
let failed = 0;

function assert(condition, message) {
    if (condition) {
        passed++;
        console.log(`  ✅ ${message}`);
    } else {
        failed++;
        console.log(`  ❌ ${message}`);
    }
}

function describe(name, fn) {
    console.log(`\n📦 ${name}`);
    fn();
}

function it(name, fn) {
    try {
        fn();
    } catch (e) {
        failed++;
        console.log(`  ❌ ${name}: ${e.message}`);
    }
}

// ==========================================
// Auth Middleware Tests
// ==========================================

describe('Auth Middleware - generateToken', () => {
    it('should generate a valid JWT token', () => {
        const user = { id: 1, email: 'test@example.com', role: 'operator' };
        const token = generateToken(user);

        assert(typeof token === 'string', 'Token is a string');
        assert(token.split('.').length === 3, 'Token has 3 parts (JWT format)');
    });

    it('should include user data in token', () => {
        const user = { id: 42, email: 'admin@example.com', role: 'admin' };
        const token = generateToken(user);
        const decoded = verifyToken(token);

        assert(decoded.id === user.id, 'Decoded ID matches');
        assert(decoded.email === user.email, 'Decoded email matches');
        assert(decoded.role === user.role, 'Decoded role matches');
    });
});

describe('Auth Middleware - verifyToken', () => {
    it('should return decoded payload for valid token', () => {
        const user = { id: 1, email: 'test@example.com', role: 'operator' };
        const token = generateToken(user);
        const decoded = verifyToken(token);

        assert(decoded !== null, 'Decoded is not null');
        assert(decoded.id === user.id, 'ID matches');
    });

    it('should return null for invalid token', () => {
        const decoded = verifyToken('invalid.token.here');
        assert(decoded === null, 'Returns null for invalid token');
    });

    it('should return null for malformed token', () => {
        const decoded1 = verifyToken('');
        const decoded2 = verifyToken('single-part');

        assert(decoded1 === null, 'Returns null for empty token');
        assert(decoded2 === null, 'Returns null for malformed token');
    });
});

// ==========================================
// Sensor Parser Tests
// ==========================================

describe('Sensor Parser - parseAcousticData', () => {
    const stationId = 'TEST-01';

    it('should detect drone-like acoustic signatures', () => {
        const data = { frequency: 1500, amplitude: 70, pattern: 'rotary' };
        const result = parseAcousticData(data, stationId);

        assert(result.detected === true, 'Detected is true');
        assert(result.method === 'acoustic', 'Method is acoustic');
        assert(result.stationId === stationId, 'Station ID matches');
    });

    it('should not detect low amplitude signals', () => {
        const data = { frequency: 1500, amplitude: 20, pattern: 'rotary' };
        const result = parseAcousticData(data, stationId);

        assert(result.detected === false, 'Not detected for low amplitude');
    });
});

describe('Sensor Parser - parseRFData', () => {
    const stationId = 'TEST-01';

    it('should detect 2.4GHz drone frequency', () => {
        const data = { frequency: 2450, signalStrength: 60 };
        const result = parseRFData(data, stationId);

        assert(result.detected === true, '2.4GHz detected');
    });

    it('should detect 5.8GHz drone frequency', () => {
        const data = { frequency: 5800, signalStrength: 60 };
        const result = parseRFData(data, stationId);

        assert(result.detected === true, '5.8GHz detected');
    });

    it('should not detect non-drone frequencies', () => {
        const data = { frequency: 1800, signalStrength: 60 };
        const result = parseRFData(data, stationId);

        assert(result.detected === false, 'Non-drone freq not detected');
    });
});

describe('Sensor Parser - parseRadarData', () => {
    const stationId = 'TEST-01';

    it('should parse valid radar readings', () => {
        const data = { distance: 200, angle: 45, velocity: 10, altitude: 50 };
        const result = parseRadarData(data, stationId);

        assert(result.detected === true, 'Radar reading detected');
        assert(result.distance === 200, 'Distance is correct');
    });

    it('should reject out-of-range readings', () => {
        const result = parseRadarData({ distance: 0 }, stationId);
        assert(result.detected === false, 'Zero distance not detected');
    });
});

// ==========================================
// Summary
// ==========================================

console.log('\n' + '='.repeat(50));
console.log(`\n📊 Test Results: ${passed} passed, ${failed} failed`);
console.log('='.repeat(50));

if (failed > 0) {
    process.exit(1);
}
