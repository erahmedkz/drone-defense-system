// server/controllers/stationController.js
// Controller for station-related operations

import { db } from '../db/database.js';

export const stationController = {
    /**
     * GET /api/stations
     * Get all stations
     */
    async getAll(req, res) {
        try {
            const stations = await db.getStations();
            res.json(stations);
        } catch (error) {
            console.error('Error fetching stations:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    },

    /**
     * PUT /api/stations/:id/status
     * Update station status
     */
    async updateStatus(req, res) {
        try {
            const { id } = req.params;
            const { status, uptimeSeconds } = req.body;
            const updated = await db.updateStationStatus(id, status, uptimeSeconds);
            res.json(updated);
        } catch (error) {
            console.error('Error updating station:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    },
};
