// tests/unit/gateway/sensorParser.test.js
// Unit tests for sensor data parser - Simplified version

describe('Sensor Parser', () => {
    const testStationId = 'TEST-01';

    describe('parseAcousticData', () => {
        let parseAcousticData;

        beforeAll(async () => {
            const module = await import('../../../server/gateway/sensorParser.js');
            parseAcousticData = module.parseAcousticData;
        });

        it('should detect drone-like acoustic signatures', () => {
            const data = {
                frequency: 1500,
                amplitude: 70,
                pattern: 'rotary',
            };

            const result = parseAcousticData(data, testStationId);

            expect(result.detected).toBe(true);
            expect(result.method).toBe('acoustic');
            expect(result.stationId).toBe(testStationId);
        });

        it('should not detect low amplitude signals', () => {
            const data = {
                frequency: 1500,
                amplitude: 20,
                pattern: 'rotary',
            };

            const result = parseAcousticData(data, testStationId);

            expect(result.detected).toBe(false);
        });
    });

    describe('parseRFData', () => {
        let parseRFData;

        beforeAll(async () => {
            const module = await import('../../../server/gateway/sensorParser.js');
            parseRFData = module.parseRFData;
        });

        it('should detect common drone frequencies', () => {
            const data24 = parseRFData({ frequency: 2450, signalStrength: 60 }, testStationId);
            expect(data24.detected).toBe(true);

            const data58 = parseRFData({ frequency: 5800, signalStrength: 60 }, testStationId);
            expect(data58.detected).toBe(true);
        });

        it('should not detect non-drone frequencies', () => {
            const data = {
                frequency: 1800,
                signalStrength: 60,
            };

            const result = parseRFData(data, testStationId);

            expect(result.detected).toBe(false);
        });
    });
});
