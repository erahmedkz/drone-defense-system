// server/services/aiAdvisor.js
// AI Advisory System - Threat analysis and recommendations

import { db } from '../db/database.js';

/**
 * Threat analysis result structure
 */
export const THREAT_ACTIONS = {
    MONITOR: 'monitor',        // Continue observing
    INVESTIGATE: 'investigate', // Requires attention
    INTERCEPT: 'intercept',     // Active countermeasures
    EVACUATE: 'evacuate',       // Critical - clear area
};

/**
 * Analyze a detection and provide AI-powered recommendations
 * @param {Object} detection - Detection object to analyze
 * @returns {Object} Advisory with threat assessment and recommendations
 */
export async function analyzeDetection(detection) {
    const startTime = Date.now();

    try {
        // Get historical data for pattern analysis
        const historicalData = await getHistoricalContext(detection);

        // Perform threat assessment
        const threatScore = calculateThreatScore(detection, historicalData);

        // Generate behavioral analysis
        const behaviorAnalysis = analyzeBehavior(detection, historicalData);

        // Determine recommended actions
        const recommendations = generateRecommendations(detection, threatScore, behaviorAnalysis);

        // Predict trajectory if moving
        const trajectoryPrediction = predictTrajectory(detection, historicalData);

        // Estimate intent based on patterns
        const intentAssessment = assessIntent(detection, behaviorAnalysis);

        const processingTime = Date.now() - startTime;

        return {
            detectionId: detection.id,
            timestamp: new Date().toISOString(),
            processingTimeMs: processingTime,

            threatAssessment: {
                overallScore: threatScore.overall,
                level: threatScore.level,
                confidence: threatScore.confidence,
                factors: threatScore.factors,
            },

            behaviorAnalysis: {
                pattern: behaviorAnalysis.pattern,
                anomalies: behaviorAnalysis.anomalies,
                riskIndicators: behaviorAnalysis.riskIndicators,
            },

            recommendations: {
                primaryAction: recommendations.primary,
                secondaryActions: recommendations.secondary,
                urgency: recommendations.urgency,
                reasoning: recommendations.reasoning,
            },

            predictions: {
                trajectory: trajectoryPrediction,
                estimatedIntent: intentAssessment.intent,
                intentConfidence: intentAssessment.confidence,
                potentialTargets: intentAssessment.potentialTargets,
            },

            context: {
                recentActivityInArea: historicalData.recentCount,
                similarDetections: historicalData.similarCount,
                stationReliability: historicalData.stationReliability,
            },
        };
    } catch (error) {
        console.error('AI Advisory error:', error);
        return {
            detectionId: detection.id,
            timestamp: new Date().toISOString(),
            error: 'Analysis failed',
            fallbackRecommendation: {
                primaryAction: THREAT_ACTIONS.MONITOR,
                reasoning: 'Default recommendation due to analysis error',
            },
        };
    }
}

/**
 * Get historical context for a detection
 */
async function getHistoricalContext(detection) {
    try {
        // Get detections in same area (within ~500m)
        const nearbyResult = await db.pool.query(`
      SELECT COUNT(*) as count
      FROM detections
      WHERE timestamp > NOW() - INTERVAL '24 hours'
      AND ABS((location->>'lat')::numeric - $1) < 0.005
      AND ABS((location->>'lon')::numeric - $2) < 0.005
    `, [detection.location.lat, detection.location.lon]);

        // Get similar drone types
        const similarResult = await db.pool.query(`
      SELECT COUNT(*) as count
      FROM detections
      WHERE timestamp > NOW() - INTERVAL '7 days'
      AND classification->>'type' = $1
    `, [detection.classification?.type || 'unknown']);

        // Get station reliability (detections vs false positives)
        const stationResult = await db.pool.query(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN threat_level IN ('critical', 'high') THEN 1 ELSE 0 END) as high_threats
      FROM detections
      WHERE station = $1
      AND timestamp > NOW() - INTERVAL '30 days'
    `, [detection.station]);

        const stationData = stationResult.rows[0];
        const reliability = stationData.total > 0
            ? Math.min(0.95, 0.7 + (stationData.high_threats / stationData.total) * 0.25)
            : 0.75;

        return {
            recentCount: parseInt(nearbyResult.rows[0]?.count || 0),
            similarCount: parseInt(similarResult.rows[0]?.count || 0),
            stationReliability: reliability,
        };
    } catch (error) {
        console.error('Error getting historical context:', error);
        return { recentCount: 0, similarCount: 0, stationReliability: 0.75 };
    }
}

/**
 * Calculate comprehensive threat score
 */
function calculateThreatScore(detection, historicalData) {
    const factors = [];
    let totalScore = 0;
    let weightSum = 0;

    // Factor 1: Declared threat level (weight: 30%)
    const threatLevelScores = { critical: 100, high: 75, moderate: 50, low: 25 };
    const threatLevelScore = threatLevelScores[detection.threat_level] || 50;
    factors.push({ name: 'Threat Level', score: threatLevelScore, weight: 0.30 });
    totalScore += threatLevelScore * 0.30;
    weightSum += 0.30;

    // Factor 2: Proximity to sensitive areas (weight: 25%)
    // In real system, would check against geo-fenced zones
    const proximityScore = detection.altitude < 50 ? 80 : detection.altitude < 100 ? 60 : 40;
    factors.push({ name: 'Altitude Risk', score: proximityScore, weight: 0.25 });
    totalScore += proximityScore * 0.25;
    weightSum += 0.25;

    // Factor 3: Speed and behavior (weight: 20%)
    const speed = detection.velocity?.speed || 0;
    const speedScore = speed > 20 ? 85 : speed > 10 ? 60 : speed > 5 ? 40 : 20;
    factors.push({ name: 'Speed Risk', score: speedScore, weight: 0.20 });
    totalScore += speedScore * 0.20;
    weightSum += 0.20;

    // Factor 4: Classification confidence (weight: 15%)
    const confidence = detection.classification?.confidence || 0.5;
    const confidenceScore = confidence > 0.9 ? 30 : confidence > 0.7 ? 50 : 70;
    factors.push({ name: 'Classification Uncertainty', score: confidenceScore, weight: 0.15 });
    totalScore += confidenceScore * 0.15;
    weightSum += 0.15;

    // Factor 5: Historical activity (weight: 10%)
    const historyScore = historicalData.recentCount > 5 ? 80 : historicalData.recentCount > 2 ? 60 : 30;
    factors.push({ name: 'Area Activity', score: historyScore, weight: 0.10 });
    totalScore += historyScore * 0.10;
    weightSum += 0.10;

    const overall = Math.round(totalScore);

    // Determine level based on overall score
    let level;
    if (overall >= 80) level = 'critical';
    else if (overall >= 60) level = 'high';
    else if (overall >= 40) level = 'moderate';
    else level = 'low';

    return {
        overall,
        level,
        confidence: historicalData.stationReliability,
        factors,
    };
}

/**
 * Analyze behavioral patterns
 */
function analyzeBehavior(detection, historicalData) {
    const anomalies = [];
    const riskIndicators = [];

    // Check for loitering (low speed, high dwell time)
    if (detection.velocity?.speed < 2) {
        riskIndicators.push('Potential surveillance/loitering');
    }

    // Check for erratic movement
    const trail = detection.trail || [];
    if (trail.length > 5) {
        const headingChanges = calculateHeadingVariance(trail);
        if (headingChanges > 90) {
            anomalies.push('Erratic flight pattern detected');
        }
    }

    // Check for altitude variations
    if (detection.altitude < 30) {
        riskIndicators.push('Low altitude operation (potential evasion)');
    }

    // Determine pattern
    let pattern = 'normal';
    if (riskIndicators.length >= 2 || anomalies.length > 0) {
        pattern = 'suspicious';
    }
    if (detection.threat_level === 'critical') {
        pattern = 'hostile';
    }

    return {
        pattern,
        anomalies,
        riskIndicators,
    };
}

/**
 * Generate recommendations based on analysis
 */
function generateRecommendations(detection, threatScore, behaviorAnalysis) {
    let primary = THREAT_ACTIONS.MONITOR;
    const secondary = [];
    let urgency = 'low';
    const reasoning = [];

    // Critical threats
    if (threatScore.level === 'critical') {
        primary = THREAT_ACTIONS.INTERCEPT;
        secondary.push(THREAT_ACTIONS.EVACUATE);
        urgency = 'immediate';
        reasoning.push('Critical threat level requires immediate response');
    }
    // High threats
    else if (threatScore.level === 'high') {
        primary = THREAT_ACTIONS.INVESTIGATE;
        secondary.push(THREAT_ACTIONS.INTERCEPT);
        urgency = 'high';
        reasoning.push('High threat level warrants investigation');
    }
    // Suspicious behavior
    else if (behaviorAnalysis.pattern === 'suspicious') {
        primary = THREAT_ACTIONS.INVESTIGATE;
        urgency = 'medium';
        reasoning.push('Suspicious behavior pattern detected');
    }
    // Moderate threats
    else if (threatScore.level === 'moderate') {
        primary = THREAT_ACTIONS.MONITOR;
        secondary.push(THREAT_ACTIONS.INVESTIGATE);
        urgency = 'medium';
        reasoning.push('Moderate threat - enhanced monitoring recommended');
    }
    // Low threats
    else {
        primary = THREAT_ACTIONS.MONITOR;
        urgency = 'low';
        reasoning.push('Low threat level - standard monitoring');
    }

    // Add specific recommendations based on risk indicators
    if (behaviorAnalysis.riskIndicators.length > 0) {
        reasoning.push(...behaviorAnalysis.riskIndicators.map(r => `Risk: ${r}`));
    }

    return { primary, secondary, urgency, reasoning };
}

/**
 * Predict future trajectory
 */
function predictTrajectory(detection, historicalData) {
    const trail = detection.trail || [];
    if (trail.length < 2) {
        return { predicted: false, reason: 'Insufficient trail data' };
    }

    const recent = trail.slice(-5);
    const avgDeltaLat = recent.reduce((sum, p, i, arr) => {
        if (i === 0) return 0;
        return sum + (p.lat - arr[i - 1].lat);
    }, 0) / (recent.length - 1);

    const avgDeltaLon = recent.reduce((sum, p, i, arr) => {
        if (i === 0) return 0;
        return sum + (p.lon - arr[i - 1].lon);
    }, 0) / (recent.length - 1);

    // Predict 5 steps ahead
    const predictions = [];
    let lastLat = trail[trail.length - 1].lat;
    let lastLon = trail[trail.length - 1].lon;

    for (let i = 1; i <= 5; i++) {
        predictions.push({
            step: i,
            lat: lastLat + avgDeltaLat * i,
            lon: lastLon + avgDeltaLon * i,
            confidence: Math.max(0.3, 0.9 - i * 0.12),
        });
    }

    return {
        predicted: true,
        trajectory: predictions,
        heading: calculateHeading(avgDeltaLat, avgDeltaLon),
    };
}

/**
 * Assess likely intent
 */
function assessIntent(detection, behaviorAnalysis) {
    const intents = [];

    // Based on drone type
    const type = detection.classification?.type || 'unknown';
    if (type === 'quadcopter' || type === 'hexacopter') {
        intents.push({ intent: 'surveillance', confidence: 0.4 });
        intents.push({ intent: 'photography', confidence: 0.3 });
    }
    if (type === 'fixed-wing') {
        intents.push({ intent: 'mapping', confidence: 0.5 });
        intents.push({ intent: 'delivery', confidence: 0.3 });
    }

    // Based on behavior
    if (behaviorAnalysis.pattern === 'suspicious') {
        intents.push({ intent: 'reconnaissance', confidence: 0.6 });
    }
    if (behaviorAnalysis.riskIndicators.some(r => r.includes('loitering'))) {
        intents.push({ intent: 'surveillance', confidence: 0.7 });
    }

    // Sort by confidence
    intents.sort((a, b) => b.confidence - a.confidence);
    const topIntent = intents[0] || { intent: 'unknown', confidence: 0.5 };

    return {
        intent: topIntent.intent,
        confidence: topIntent.confidence,
        potentialTargets: [], // Would be populated from geo-fence data
    };
}

// =============================================
// Helper Functions
// =============================================

function calculateHeadingVariance(trail) {
    if (trail.length < 3) return 0;

    let totalVariance = 0;
    for (let i = 2; i < trail.length; i++) {
        const h1 = calculateHeading(
            trail[i - 1].lat - trail[i - 2].lat,
            trail[i - 1].lon - trail[i - 2].lon
        );
        const h2 = calculateHeading(
            trail[i].lat - trail[i - 1].lat,
            trail[i].lon - trail[i - 1].lon
        );
        totalVariance += Math.abs(h2 - h1);
    }

    return totalVariance / (trail.length - 2);
}

function calculateHeading(deltaLat, deltaLon) {
    return (Math.atan2(deltaLon, deltaLat) * 180 / Math.PI + 360) % 360;
}

/**
 * Get AI advisory for multiple detections
 */
export async function analyzeMultipleDetections(detections) {
    const advisories = await Promise.all(
        detections.map(d => analyzeDetection(d))
    );

    // Sort by threat score
    advisories.sort((a, b) =>
        (b.threatAssessment?.overallScore || 0) - (a.threatAssessment?.overallScore || 0)
    );

    return {
        timestamp: new Date().toISOString(),
        totalAnalyzed: advisories.length,
        criticalCount: advisories.filter(a => a.threatAssessment?.level === 'critical').length,
        advisories,
    };
}

export default {
    analyzeDetection,
    analyzeMultipleDetections,
    THREAT_ACTIONS,
};
