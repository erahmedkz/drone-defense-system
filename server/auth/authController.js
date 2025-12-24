// server/auth/authController.js
// Authentication controller with login, register, and user management

import bcrypt from 'bcrypt';
import { generateToken } from './authMiddleware.js';

const SALT_ROUNDS = 12;

/**
 * Create auth controller with database pool dependency injection
 * @param {import('pg').Pool} pool - PostgreSQL pool instance
 */
export function createAuthController(pool) {
    return {
        /**
         * POST /api/auth/register
         * Register a new user
         */
        async register(req, res) {
            try {
                const { email, password, name } = req.body;

                // Validation
                if (!email || !password) {
                    return res.status(400).json({ error: 'Email and password are required' });
                }

                if (password.length < 8) {
                    return res.status(400).json({ error: 'Password must be at least 8 characters' });
                }

                // Email format validation
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(email)) {
                    return res.status(400).json({ error: 'Invalid email format' });
                }

                // Check if user already exists
                const existingUser = await pool.query(
                    'SELECT id FROM users WHERE email = $1',
                    [email.toLowerCase()]
                );

                if (existingUser.rows.length > 0) {
                    return res.status(409).json({ error: 'User with this email already exists' });
                }

                // Hash password
                const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

                // Insert new user
                const result = await pool.query(
                    `INSERT INTO users (email, password_hash, name, role)
           VALUES ($1, $2, $3, $4)
           RETURNING id, email, name, role, created_at`,
                    [email.toLowerCase(), passwordHash, name || null, 'operator']
                );

                const user = result.rows[0];
                const token = generateToken(user);

                console.log(`✅ New user registered: ${user.email}`);

                res.status(201).json({
                    message: 'Registration successful',
                    user: {
                        id: user.id,
                        email: user.email,
                        name: user.name,
                        role: user.role,
                    },
                    token,
                });
            } catch (error) {
                console.error('Registration error:', error);
                res.status(500).json({ error: 'Internal server error during registration' });
            }
        },

        /**
         * POST /api/auth/login
         * Authenticate user and return JWT
         */
        async login(req, res) {
            try {
                const { email, password } = req.body;

                // Validation
                if (!email || !password) {
                    return res.status(400).json({ error: 'Email and password are required' });
                }

                // Find user
                const result = await pool.query(
                    'SELECT id, email, password_hash, name, role FROM users WHERE email = $1',
                    [email.toLowerCase()]
                );

                if (result.rows.length === 0) {
                    // Use generic error to prevent user enumeration
                    return res.status(401).json({ error: 'Invalid email or password' });
                }

                const user = result.rows[0];

                // Verify password
                const isValidPassword = await bcrypt.compare(password, user.password_hash);

                if (!isValidPassword) {
                    console.warn(`⚠️ Failed login attempt for: ${email}`);
                    return res.status(401).json({ error: 'Invalid email or password' });
                }

                // Update last login timestamp
                await pool.query(
                    'UPDATE users SET last_login = NOW() WHERE id = $1',
                    [user.id]
                );

                const token = generateToken(user);

                console.log(`✅ User logged in: ${user.email}`);

                res.json({
                    message: 'Login successful',
                    user: {
                        id: user.id,
                        email: user.email,
                        name: user.name,
                        role: user.role,
                    },
                    token,
                });
            } catch (error) {
                console.error('Login error:', error);
                res.status(500).json({ error: 'Internal server error during login' });
            }
        },

        /**
         * GET /api/auth/me
         * Get current authenticated user info
         */
        async getCurrentUser(req, res) {
            try {
                const result = await pool.query(
                    'SELECT id, email, name, role, created_at, last_login FROM users WHERE id = $1',
                    [req.user.id]
                );

                if (result.rows.length === 0) {
                    return res.status(404).json({ error: 'User not found' });
                }

                res.json({ user: result.rows[0] });
            } catch (error) {
                console.error('Get current user error:', error);
                res.status(500).json({ error: 'Internal server error' });
            }
        },

        /**
         * PUT /api/auth/password
         * Change user password
         */
        async changePassword(req, res) {
            try {
                const { currentPassword, newPassword } = req.body;

                if (!currentPassword || !newPassword) {
                    return res.status(400).json({ error: 'Current and new passwords are required' });
                }

                if (newPassword.length < 8) {
                    return res.status(400).json({ error: 'New password must be at least 8 characters' });
                }

                // Get current password hash
                const result = await pool.query(
                    'SELECT password_hash FROM users WHERE id = $1',
                    [req.user.id]
                );

                if (result.rows.length === 0) {
                    return res.status(404).json({ error: 'User not found' });
                }

                // Verify current password
                const isValid = await bcrypt.compare(currentPassword, result.rows[0].password_hash);
                if (!isValid) {
                    return res.status(401).json({ error: 'Current password is incorrect' });
                }

                // Hash and save new password
                const newPasswordHash = await bcrypt.hash(newPassword, SALT_ROUNDS);
                await pool.query(
                    'UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2',
                    [newPasswordHash, req.user.id]
                );

                console.log(`✅ Password changed for user: ${req.user.email}`);

                res.json({ message: 'Password changed successfully' });
            } catch (error) {
                console.error('Change password error:', error);
                res.status(500).json({ error: 'Internal server error' });
            }
        },

        /**
         * POST /api/auth/refresh
         * Refresh JWT token
         */
        async refreshToken(req, res) {
            try {
                // User is already validated by authMiddleware
                const result = await pool.query(
                    'SELECT id, email, name, role FROM users WHERE id = $1',
                    [req.user.id]
                );

                if (result.rows.length === 0) {
                    return res.status(404).json({ error: 'User not found' });
                }

                const user = result.rows[0];
                const token = generateToken(user);

                res.json({ token });
            } catch (error) {
                console.error('Token refresh error:', error);
                res.status(500).json({ error: 'Internal server error' });
            }
        },
    };
}
