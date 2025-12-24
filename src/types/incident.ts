// src/types/incident.ts

export type IncidentStatus = 'open' | 'under_investigation' | 'resolved' | 'closed';
export type IncidentSeverity = 'low' | 'medium' | 'high' | 'critical';

export interface IncidentNote {
  id: string;
  text: string;
  author: string;
  createdAt: string;
}

export interface IncidentUpdate {
  id: string;
  message: string;
  author: string;
  createdAt: string;
}

export interface Incident {
  id: string; // e.g. INC-2025-0001
  type:
  | 'unauthorized_uav'
  | 'airspace_violation'
  | 'near_miss'
  | 'suspicious_activity'
  | 'equipment_malfunction';
  severity: IncidentSeverity;
  status: IncidentStatus;
  createdAt: string;
  updatedAt: string;
  location: {
    lat: number;
    lon: number;
  } | null;
  detectionId?: string;
  description: string;
  assignedTo?: string;
  notes?: IncidentNote[];
  updates?: IncidentUpdate[];
}
