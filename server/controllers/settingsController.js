// server/controllers/settingsController.js
// Controller for settings operations

import { db } from '../db/database.js';

export const settingsController = {
    /**
     * GET /api/settings
     * Get all settings
     */
    async getAll(req, res) {
        try {
            const settings = await db.getSettings();
            res.json(settings);
        } catch (error) {
            console.error('Error fetching settings:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    },

    /**
     * PUT /api/settings/:id
     * Update a specific setting
     */
    async update(req, res) {
        try {
            const { id } = req.params;
            const value = req.body;
            const updated = await db.updateSetting(id, value);
            res.json(updated);
        } catch (error) {
            console.error('Error updating setting:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    },
};
