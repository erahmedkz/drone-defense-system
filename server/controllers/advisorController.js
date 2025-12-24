// server/controllers/advisorController.js
// Controller for AI Advisory operations

import { db } from '../db/database.js';
import { analyzeDetection, analyzeMultipleDetections } from '../services/aiAdvisor.js';
import { notificationService } from '../services/notificationService.js';

export const advisorController = {
    /**
     * GET /api/advisor/analyze/:detectionId
     * Get AI advisory for a specific detection
     */
    async analyzeById(req, res) {
        try {
            const { detectionId } = req.params;

            const detection = await db.getDetectionById(detectionId);
            if (!detection) {
                return res.status(404).json({ error: 'Detection not found' });
            }

            const advisory = await analyzeDetection(detection);
            res.json(advisory);
        } catch (error) {
            console.error('Error analyzing detection:', error);
            res.status(500).json({ error: 'Analysis failed' });
        }
    },

    /**
     * POST /api/advisor/analyze
     * Analyze a detection object directly (for real-time analysis)
     */
    async analyzeDetection(req, res) {
        try {
            const detection = req.body;

            if (!detection || !detection.id) {
                return res.status(400).json({ error: 'Detection data required' });
            }

            const advisory = await analyzeDetection(detection);
            res.json(advisory);
        } catch (error) {
            console.error('Error analyzing detection:', error);
            res.status(500).json({ error: 'Analysis failed' });
        }
    },

    /**
     * GET /api/advisor/analyze-active
     * Analyze all active detections
     */
    async analyzeActive(req, res) {
        try {
            const activeDetections = await db.getActiveDetections();

            if (activeDetections.length === 0) {
                return res.json({
                    timestamp: new Date().toISOString(),
                    message: 'No active detections',
                    advisories: [],
                });
            }

            const result = await analyzeMultipleDetections(activeDetections);
            res.json(result);
        } catch (error) {
            console.error('Error analyzing active detections:', error);
            res.status(500).json({ error: 'Analysis failed' });
        }
    },

    /**
     * GET /api/advisor/threat-summary
     * Get overall threat summary
     */
    async getThreatSummary(req, res) {
        try {
            const activeDetections = await db.getActiveDetections();
            const result = await analyzeMultipleDetections(activeDetections);

            const summary = {
                timestamp: new Date().toISOString(),
                totalActive: activeDetections.length,
                threatBreakdown: {
                    critical: result.advisories.filter(a => a.threatAssessment?.level === 'critical').length,
                    high: result.advisories.filter(a => a.threatAssessment?.level === 'high').length,
                    moderate: result.advisories.filter(a => a.threatAssessment?.level === 'moderate').length,
                    low: result.advisories.filter(a => a.threatAssessment?.level === 'low').length,
                },
                recommendedActions: {
                    intercept: result.advisories.filter(a => a.recommendations?.primaryAction === 'intercept').length,
                    investigate: result.advisories.filter(a => a.recommendations?.primaryAction === 'investigate').length,
                    monitor: result.advisories.filter(a => a.recommendations?.primaryAction === 'monitor').length,
                },
                highestThreat: result.advisories[0] || null,
                systemStatus: activeDetections.length === 0
                    ? 'all-clear'
                    : result.criticalCount > 0
                        ? 'critical'
                        : result.advisories.filter(a => a.threatAssessment?.level === 'high').length > 0
                            ? 'elevated'
                            : 'normal',
            };

            res.json(summary);
        } catch (error) {
            console.error('Error getting threat summary:', error);
            res.status(500).json({ error: 'Failed to get threat summary' });
        }
    },
};
