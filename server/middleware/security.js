// server/middleware/security.js
// Security middleware: CORS, rate limiting, security headers

/**
 * Create rate limiter middleware
 * @param {number} windowMs - Time window in milliseconds
 * @param {number} maxRequests - Maximum requests per window
 * @returns {Function} Express middleware
 */
export function createRateLimiter(windowMs = 60000, maxRequests = 100) {
    const requestCounts = new Map();

    // Cleanup old entries periodically
    setInterval(() => {
        const now = Date.now();
        for (const [ip, record] of requestCounts) {
            if (now > record.resetTime) {
                requestCounts.delete(ip);
            }
        }
    }, windowMs);

    return (req, res, next) => {
        const ip = req.ip || req.socket.remoteAddress;
        const now = Date.now();

        if (!requestCounts.has(ip)) {
            requestCounts.set(ip, { count: 1, resetTime: now + windowMs });
        } else {
            const record = requestCounts.get(ip);
            if (now > record.resetTime) {
                record.count = 1;
                record.resetTime = now + windowMs;
            } else {
                record.count++;
                if (record.count > maxRequests) {
                    console.warn(`⚠️ Rate limit exceeded for IP: ${ip}`);
                    return res.status(429).json({ error: 'Too many requests. Please try again later.' });
                }
            }
        }
        next();
    };
}

/**
 * Security headers middleware
 * @param {boolean} isProduction - Whether running in production mode
 * @returns {Function} Express middleware
 */
export function securityHeaders(isProduction = false) {
    return (req, res, next) => {
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader('X-Frame-Options', 'DENY');
        res.setHeader('X-XSS-Protection', '1; mode=block');
        if (isProduction) {
            res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
        }
        next();
    };
}

/**
 * Create CORS options based on allowed origins
 * @param {string[]} allowedOrigins - List of allowed origins
 * @returns {Object} CORS configuration object
 */
export function createCorsOptions(allowedOrigins) {
    return {
        origin: (origin, callback) => {
            // Allow requests with no origin (mobile apps, curl, Postman)
            if (!origin) return callback(null, true);

            if (allowedOrigins.includes(origin)) {
                callback(null, true);
            } else {
                console.warn(`⚠️ CORS blocked request from origin: ${origin}`);
                callback(new Error('Not allowed by CORS'));
            }
        },
        methods: ['GET', 'POST', 'PUT', 'DELETE'],
        credentials: true,
    };
}
