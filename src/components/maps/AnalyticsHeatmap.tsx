// src/components/maps/AnalyticsHeatmap.tsx

import { MapContainer, TileLayer, Circle } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import type { Detection } from '../../types/detection';

interface AnalyticsHeatmapProps {
  detections: Detection[];
}

const CENTER: [number, number] = [51.128, 71.43];

export function AnalyticsHeatmap({ detections }: AnalyticsHeatmapProps) {
  return (
    <div className="h-full w-full overflow-hidden rounded-md">
      <MapContainer
        center={CENTER}
        zoom={13}
        className="h-full w-full"
        zoomControl={false}
        preferCanvas
      >
        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {detections.map((d) => {
          const baseRadius = 150;
          const threatRadiusMultiplier =
            d.threat_level === 'critical'
              ? 2.0
              : d.threat_level === 'high'
              ? 1.5
              : d.threat_level === 'moderate'
              ? 1.2
              : 1;
          const radius = baseRadius * threatRadiusMultiplier;

          const color =
            d.threat_level === 'critical'
              ? '#ff00ff'
              : d.threat_level === 'high'
              ? '#ff4757'
              : d.threat_level === 'moderate'
              ? '#ffcc00'
              : '#00ff41';

          return (
            <Circle
              key={d.id}
              center={[d.location.lat, d.location.lon]}
              radius={radius}
              pathOptions={{ color, fillColor: color, fillOpacity: 0.15, weight: 0.5 }}
            />
          );
        })}
      </MapContainer>
    </div>
  );
}
