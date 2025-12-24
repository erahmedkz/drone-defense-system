// tests/unit/auth/authMiddleware.test.js
// Unit tests for authentication middleware

describe('Auth Middleware', () => {
    let generateToken, verifyToken;

    beforeAll(async () => {
        const module = await import('../../../server/auth/authMiddleware.js');
        generateToken = module.generateToken;
        verifyToken = module.verifyToken;
    });

    describe('generateToken', () => {
        it('should generate a valid JWT token for a user', () => {
            const user = {
                id: 1,
                email: 'test@example.com',
                role: 'operator',
            };

            const token = generateToken(user);

            expect(token).toBeDefined();
            expect(typeof token).toBe('string');
            expect(token.split('.').length).toBe(3);
        });

        it('should include user data in the token payload', () => {
            const user = {
                id: 42,
                email: 'admin@example.com',
                role: 'admin',
            };

            const token = generateToken(user);
            const decoded = verifyToken(token);

            expect(decoded).toBeDefined();
            expect(decoded.id).toBe(user.id);
            expect(decoded.email).toBe(user.email);
            expect(decoded.role).toBe(user.role);
        });
    });

    describe('verifyToken', () => {
        it('should return decoded payload for valid token', () => {
            const user = { id: 1, email: 'test@example.com', role: 'operator' };
            const token = generateToken(user);

            const decoded = verifyToken(token);

            expect(decoded).toBeDefined();
            expect(decoded.id).toBe(user.id);
        });

        it('should return null for invalid token', () => {
            const invalidToken = 'invalid.token.here';

            const decoded = verifyToken(invalidToken);

            expect(decoded).toBeNull();
        });

        it('should return null for malformed token', () => {
            const malformedTokens = ['', 'single-part'];

            malformedTokens.forEach(token => {
                const decoded = verifyToken(token);
                expect(decoded).toBeNull();
            });
        });
    });
});
