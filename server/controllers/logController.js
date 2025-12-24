// server/controllers/logController.js
// Controller for system log operations

import { db } from '../db/database.js';

export const logController = {
    /**
     * GET /api/logs
     * Get system logs with optional limit
     */
    async getAll(req, res) {
        try {
            const limit = parseInt(req.query.limit) || 100;
            const logs = await db.getSystemLogs(limit);
            res.json(logs);
        } catch (error) {
            console.error('Error fetching logs:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    },
};
