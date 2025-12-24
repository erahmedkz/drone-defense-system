// server/controllers/detectionController.js
// Controller for detection-related operations

import { db } from '../db/database.js';

export const detectionController = {
    /**
     * GET /api/detections
     * Get all detections
     */
    async getAll(req, res) {
        try {
            const detections = await db.getDetections();
            res.json(detections);
        } catch (error) {
            console.error('Error fetching detections:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    },

    /**
     * GET /api/detections/active
     * Get only active detections
     */
    async getActive(req, res) {
        try {
            const detections = await db.getActiveDetections();
            res.json(detections);
        } catch (error) {
            console.error('Error fetching active detections:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    },

    /**
     * PUT /api/detections/:id
     * Update detection data
     */
    async update(req, res) {
        try {
            const { id } = req.params;
            const updates = req.body;
            const updated = await db.updateDetection(id, updates);
            res.json(updated);
        } catch (error) {
            console.error('Error updating detection:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    },
};
