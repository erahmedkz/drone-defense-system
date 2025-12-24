// src/types/station.ts

export type StationStatus = 'online' | 'warning' | 'offline';

export interface Station {
  id: string; // e.g. ALPHA-01
  name: string;
  status: StationStatus;
  location: {
    lat: number;
    lon: number;
  };
  uptimeSeconds: number;
  sensors: {
    acoustic: boolean;
    visual: boolean;
    rf: boolean;
  };
  updatedAt?: string;
}
