// src/services/advisorService.ts
// Frontend service for AI Advisor API

import { getAuthHeaders } from './authService';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

/**
 * Threat assessment result from AI Advisor
 */
export interface ThreatAssessment {
    overallScore: number;
    level: 'critical' | 'high' | 'moderate' | 'low';
    confidence: number;
    factors: Array<{
        name: string;
        score: number;
        weight: number;
    }>;
}

/**
 * Behavior analysis from AI Advisor
 */
export interface BehaviorAnalysis {
    pattern: 'normal' | 'suspicious' | 'hostile';
    anomalies: string[];
    riskIndicators: string[];
}

/**
 * Recommendations from AI Advisor
 */
export interface Recommendations {
    primaryAction: 'monitor' | 'investigate' | 'intercept' | 'evacuate';
    secondaryActions: string[];
    urgency: 'low' | 'medium' | 'high' | 'immediate';
    reasoning: string[];
}

/**
 * Trajectory prediction
 */
export interface TrajectoryPrediction {
    predicted: boolean;
    trajectory?: Array<{
        step: number;
        lat: number;
        lon: number;
        confidence: number;
    }>;
    heading?: number;
    reason?: string;
}

/**
 * Full AI Advisory response
 */
export interface AIAdvisory {
    detectionId: string;
    timestamp: string;
    processingTimeMs: number;
    threatAssessment: ThreatAssessment;
    behaviorAnalysis: BehaviorAnalysis;
    recommendations: Recommendations;
    predictions: {
        trajectory: TrajectoryPrediction;
        estimatedIntent: string;
        intentConfidence: number;
        potentialTargets: string[];
    };
    context: {
        recentActivityInArea: number;
        similarDetections: number;
        stationReliability: number;
    };
}

/**
 * Threat summary response
 */
export interface ThreatSummary {
    timestamp: string;
    totalActive: number;
    threatBreakdown: {
        critical: number;
        high: number;
        moderate: number;
        low: number;
    };
    recommendedActions: {
        intercept: number;
        investigate: number;
        monitor: number;
    };
    highestThreat: AIAdvisory | null;
    systemStatus: 'all-clear' | 'normal' | 'elevated' | 'critical';
}

/**
 * Get AI advisory for a specific detection
 */
export async function analyzeDetection(detectionId: string): Promise<AIAdvisory | null> {
    try {
        const response = await fetch(`${API_URL}/api/advisor/analyze/${detectionId}`, {
            headers: getAuthHeaders(),
        });

        if (!response.ok) {
            throw new Error('Failed to analyze detection');
        }

        return await response.json();
    } catch (error) {
        console.error('Error analyzing detection:', error);
        return null;
    }
}

/**
 * Analyze all active detections
 */
export async function analyzeActiveDetections(): Promise<{
    timestamp: string;
    totalAnalyzed: number;
    criticalCount: number;
    advisories: AIAdvisory[];
} | null> {
    try {
        const response = await fetch(`${API_URL}/api/advisor/analyze-active`, {
            headers: getAuthHeaders(),
        });

        if (!response.ok) {
            throw new Error('Failed to analyze active detections');
        }

        return await response.json();
    } catch (error) {
        console.error('Error analyzing active detections:', error);
        return null;
    }
}

/**
 * Get overall threat summary
 */
export async function getThreatSummary(): Promise<ThreatSummary | null> {
    try {
        const response = await fetch(`${API_URL}/api/advisor/threat-summary`, {
            headers: getAuthHeaders(),
        });

        if (!response.ok) {
            throw new Error('Failed to get threat summary');
        }

        return await response.json();
    } catch (error) {
        console.error('Error getting threat summary:', error);
        return null;
    }
}

/**
 * Get action badge color based on recommended action
 */
export function getActionColor(action: string): string {
    const colors: Record<string, string> = {
        intercept: '#dc2626', // red
        investigate: '#f59e0b', // amber
        monitor: '#10b981', // green
        evacuate: '#7c3aed', // purple
    };
    return colors[action] || '#6b7280';
}

/**
 * Get urgency badge color
 */
export function getUrgencyColor(urgency: string): string {
    const colors: Record<string, string> = {
        immediate: '#dc2626',
        high: '#f59e0b',
        medium: '#3b82f6',
        low: '#10b981',
    };
    return colors[urgency] || '#6b7280';
}

/**
 * Get threat level color
 */
export function getThreatLevelColor(level: string): string {
    const colors: Record<string, string> = {
        critical: '#dc2626',
        high: '#f59e0b',
        moderate: '#3b82f6',
        low: '#10b981',
    };
    return colors[level] || '#6b7280';
}

/**
 * Format threat score as percentage
 */
export function formatThreatScore(score: number): string {
    return `${Math.round(score)}%`;
}

export default {
    analyzeDetection,
    analyzeActiveDetections,
    getThreatSummary,
    getActionColor,
    getUrgencyColor,
    getThreatLevelColor,
    formatThreatScore,
};
