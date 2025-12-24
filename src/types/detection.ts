// src/types/detection.ts

export type ThreatLevel = 'low' | 'moderate' | 'high' | 'critical';
export type DetectionStatus = 'active' | 'resolved' | 'false_positive';
export type DroneType = 'quadcopter' | 'hexacopter' | 'fixed-wing' | 'unknown';

export interface Detection {
  id: string;
  timestamp: string;
  station: string;
  classification: {
    type: DroneType;
    model: string;
    confidence: number;
  };
  threat_level: ThreatLevel;
  location: {
    lat: number;
    lon: number;
  };
  velocity: {
    speed: number;
    heading: number;
  };
  altitude: number;
  detection_methods: string[];
  status: DetectionStatus;
  trail: Array<{ lat: number; lon: number }>;
}
