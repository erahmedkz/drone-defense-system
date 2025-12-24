// server/controllers/alertController.js
// Controller for alert-related operations

import { db } from '../db/database.js';

export const alertController = {
    /**
     * GET /api/alerts
     * Get alerts with optional limit
     */
    async getAll(req, res) {
        try {
            const limit = parseInt(req.query.limit) || 50;
            const alerts = await db.getAlerts(limit);
            res.json(alerts);
        } catch (error) {
            console.error('Error fetching alerts:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    },
};
