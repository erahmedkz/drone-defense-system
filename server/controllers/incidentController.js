// server/controllers/incidentController.js
// Controller for incident management operations

import { db } from '../db/database.js';

export const incidentController = {
    /**
     * GET /api/incidents
     * Get all incidents with optional filters
     */
    async getAll(req, res) {
        try {
            const { status, severity, limit } = req.query;
            const filters = {};

            if (status) filters.status = status;
            if (severity) filters.severity = severity;
            if (limit) filters.limit = parseInt(limit);

            const incidents = await db.getIncidents(filters);
            res.json(incidents);
        } catch (error) {
            console.error('Error fetching incidents:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    },

    /**
     * GET /api/incidents/:id
     * Get a specific incident
     */
    async getById(req, res) {
        try {
            const { id } = req.params;
            const incident = await db.getIncidentById(id);

            if (!incident) {
                return res.status(404).json({ error: 'Incident not found' });
            }

            res.json(incident);
        } catch (error) {
            console.error('Error fetching incident:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    },

    /**
     * POST /api/incidents
     * Create a new incident
     */
    async create(req, res) {
        try {
            const { type, severity, location, detectionId, description, assignedTo } = req.body;

            // Validate required fields
            if (!type || !severity || !location) {
                return res.status(400).json({
                    error: 'Missing required fields',
                    required: ['type', 'severity', 'location']
                });
            }

            // Generate incident ID
            const id = `INC-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`;

            const incident = await db.createIncident({
                id,
                type,
                severity,
                location,
                detectionId,
                description,
                assignedTo: assignedTo || 'Unassigned',
            });

            // Log the creation
            await db.insertSystemLog({
                timestamp: new Date().toISOString(),
                type: 'INFO',
                message: `Incident ${id} created: ${type} - ${severity}`,
            });

            res.status(201).json(incident);
        } catch (error) {
            console.error('Error creating incident:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    },

    /**
     * PUT /api/incidents/:id
     * Update an incident
     */
    async update(req, res) {
        try {
            const { id } = req.params;
            const updates = req.body;

            const existing = await db.getIncidentById(id);
            if (!existing) {
                return res.status(404).json({ error: 'Incident not found' });
            }

            const updated = await db.updateIncident(id, updates);

            // Log status changes
            if (updates.status && updates.status !== existing.status) {
                await db.insertSystemLog({
                    timestamp: new Date().toISOString(),
                    type: 'INFO',
                    message: `Incident ${id} status changed: ${existing.status} → ${updates.status}`,
                });
            }

            res.json(updated);
        } catch (error) {
            console.error('Error updating incident:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    },

    /**
     * DELETE /api/incidents/:id
     * Delete an incident
     */
    async delete(req, res) {
        try {
            const { id } = req.params;

            const deleted = await db.deleteIncident(id);
            if (!deleted) {
                return res.status(404).json({ error: 'Incident not found' });
            }

            await db.insertSystemLog({
                timestamp: new Date().toISOString(),
                type: 'INFO',
                message: `Incident ${id} deleted`,
            });

            res.json({ success: true, deleted });
        } catch (error) {
            console.error('Error deleting incident:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    },

    /**
     * POST /api/incidents/:id/resolve
     * Resolve an incident with resolution notes
     */
    async resolve(req, res) {
        try {
            const { id } = req.params;
            const { resolution } = req.body;

            const updated = await db.updateIncident(id, {
                status: 'resolved',
                resolution: resolution || 'Resolved',
            });

            if (!updated) {
                return res.status(404).json({ error: 'Incident not found' });
            }

            await db.insertSystemLog({
                timestamp: new Date().toISOString(),
                type: 'INFO',
                message: `Incident ${id} resolved: ${resolution || 'No details'}`,
            });

            res.json(updated);
        } catch (error) {
            console.error('Error resolving incident:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    },
};
