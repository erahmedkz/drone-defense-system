// server/controllers/analyticsController.js
// Controller for analytics and data export operations

import { db } from '../db/database.js';

export const analyticsController = {
    /**
     * GET /api/analytics/stats
     * Get detection statistics for a date range
     */
    async getStats(req, res) {
        try {
            const { startDate, endDate, stationId } = req.query;

            // Default to last 7 days
            const end = endDate ? new Date(endDate) : new Date();
            const start = startDate ? new Date(startDate) : new Date(end.getTime() - 7 * 24 * 60 * 60 * 1000);

            const stats = await db.getDetectionStats(start.toISOString(), end.toISOString(), stationId);
            res.json({
                period: { start: start.toISOString(), end: end.toISOString() },
                stationId: stationId || 'all',
                data: stats,
            });
        } catch (error) {
            console.error('Error fetching stats:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    },

    /**
     * GET /api/analytics/hourly
     * Get hourly detection breakdown for a specific date
     */
    async getHourlyStats(req, res) {
        try {
            const { date } = req.query;
            const targetDate = date || new Date().toISOString().split('T')[0];

            const stats = await db.getHourlyStats(targetDate);
            res.json({
                date: targetDate,
                data: stats,
            });
        } catch (error) {
            console.error('Error fetching hourly stats:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    },

    /**
     * GET /api/analytics/stations
     * Get per-station detection statistics
     */
    async getStationStats(req, res) {
        try {
            const { startDate, endDate } = req.query;

            const end = endDate ? new Date(endDate) : new Date();
            const start = startDate ? new Date(startDate) : new Date(end.getTime() - 30 * 24 * 60 * 60 * 1000);

            const stats = await db.getStationStats(start.toISOString(), end.toISOString());
            res.json({
                period: { start: start.toISOString(), end: end.toISOString() },
                data: stats,
            });
        } catch (error) {
            console.error('Error fetching station stats:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    },

    /**
     * GET /api/analytics/threats
     * Get threat level distribution
     */
    async getThreatDistribution(req, res) {
        try {
            const { days = 30 } = req.query;
            const stats = await db.getThreatDistribution(parseInt(days));
            res.json({
                days: parseInt(days),
                data: stats,
            });
        } catch (error) {
            console.error('Error fetching threat distribution:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    },

    /**
     * GET /api/analytics/heatmap
     * Get heatmap data for detection locations
     */
    async getHeatmapData(req, res) {
        try {
            const { startDate, endDate } = req.query;

            const end = endDate ? new Date(endDate) : new Date();
            const start = startDate ? new Date(startDate) : new Date(end.getTime() - 7 * 24 * 60 * 60 * 1000);

            const data = await db.getHeatmapData(start.toISOString(), end.toISOString());
            res.json({
                period: { start: start.toISOString(), end: end.toISOString() },
                points: data,
            });
        } catch (error) {
            console.error('Error fetching heatmap data:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    },

    /**
     * GET /api/analytics/classifications
     * Get classification breakdown
     */
    async getClassifications(req, res) {
        try {
            const { days = 30 } = req.query;
            const stats = await db.getClassificationStats(parseInt(days));
            res.json({
                days: parseInt(days),
                data: stats,
            });
        } catch (error) {
            console.error('Error fetching classification stats:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    },

    /**
     * GET /api/analytics/export/detections
     * Export detections as JSON or CSV
     */
    async exportDetections(req, res) {
        try {
            const { format = 'json', startDate, endDate } = req.query;

            // Get detections
            let detections = await db.getDetections();

            // Filter by date if provided
            if (startDate || endDate) {
                const start = startDate ? new Date(startDate) : new Date(0);
                const end = endDate ? new Date(endDate) : new Date();

                detections = detections.filter(d => {
                    const ts = new Date(d.timestamp);
                    return ts >= start && ts <= end;
                });
            }

            if (format === 'csv') {
                // Generate CSV
                const headers = ['id', 'timestamp', 'station', 'type', 'model', 'threat_level', 'latitude', 'longitude', 'altitude', 'speed', 'status'];
                const rows = detections.map(d => [
                    d.id,
                    d.timestamp,
                    d.station,
                    d.classification?.type || '',
                    d.classification?.model || '',
                    d.threat_level,
                    d.location?.lat || '',
                    d.location?.lon || '',
                    d.altitude,
                    d.velocity?.speed || '',
                    d.status,
                ]);

                const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');

                res.setHeader('Content-Type', 'text/csv');
                res.setHeader('Content-Disposition', `attachment; filename=detections_${new Date().toISOString().split('T')[0]}.csv`);
                res.send(csv);
            } else {
                // JSON format
                res.setHeader('Content-Disposition', `attachment; filename=detections_${new Date().toISOString().split('T')[0]}.json`);
                res.json({
                    exported_at: new Date().toISOString(),
                    count: detections.length,
                    detections,
                });
            }
        } catch (error) {
            console.error('Error exporting detections:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    },

    /**
     * GET /api/analytics/export/incidents
     * Export incidents as JSON or CSV
     */
    async exportIncidents(req, res) {
        try {
            const { format = 'json' } = req.query;

            const incidents = await db.getIncidents({});

            if (format === 'csv') {
                const headers = ['id', 'type', 'severity', 'status', 'created_at', 'resolved_at', 'assigned_to', 'description'];
                const rows = incidents.map(i => [
                    i.id,
                    i.type,
                    i.severity,
                    i.status,
                    i.created_at,
                    i.resolved_at || '',
                    i.assigned_to || '',
                    `"${(i.description || '').replace(/"/g, '""')}"`,
                ]);

                const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');

                res.setHeader('Content-Type', 'text/csv');
                res.setHeader('Content-Disposition', `attachment; filename=incidents_${new Date().toISOString().split('T')[0]}.csv`);
                res.send(csv);
            } else {
                res.setHeader('Content-Disposition', `attachment; filename=incidents_${new Date().toISOString().split('T')[0]}.json`);
                res.json({
                    exported_at: new Date().toISOString(),
                    count: incidents.length,
                    incidents,
                });
            }
        } catch (error) {
            console.error('Error exporting incidents:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    },

    /**
     * GET /api/analytics/trajectory/:detectionId
     * Get trajectory/trail for a specific detection
     */
    async getTrajectory(req, res) {
        try {
            const { detectionId } = req.params;
            const trajectory = await db.getFullTrajectory(detectionId);

            res.json({
                detectionId,
                pointCount: trajectory.length,
                trajectory,
            });
        } catch (error) {
            console.error('Error fetching trajectory:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    },
};
