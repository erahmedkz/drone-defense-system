// src/components/maps/TacticalMap.tsx

import { MapContainer, TileLayer, Marker, Popup, Circle, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { Detection } from '../../types/detection';
import type { Station } from '../../types/station';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { threatColor, stationStatusColor } from '../../utils';

interface TacticalMapProps {
  detections: Detection[];
  stations: Station[];
}

const DEFAULT_CENTER: [number, number] = [51.128, 71.43];

// Simple icon factories
const stationIcon = (color: string) =>
  L.divIcon({
    className: '',
    html: `<div style="width:18px;height:18px;border-radius:50%;border:2px solid ${color};background:rgba(10,14,26,0.9);box-shadow:0 0 10px rgba(0,255,255,0.7);"></div>`,
  });

const droneIcon = (color: string, heading: number) =>
  L.divIcon({
    className: '',
    html: `<div style="transform:rotate(${heading}deg);width:18px;height:18px;border-radius:4px;border:2px solid ${color};background:rgba(0,0,0,0.8);box-shadow:0 0 10px rgba(0,255,255,0.7);"></div>`,
  });

export function TacticalMap({ detections, stations }: TacticalMapProps) {
  const focusId = useSelector((state: RootState) => state.detections.focusedId);
  return (
    <div className="relative z-10 h-full w-full overflow-hidden rounded-md">
      <MapContainer
        center={DEFAULT_CENTER}
        zoom={13}
        className="h-full w-full"
        zoomControl
        preferCanvas
      >
        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <FocusController detections={detections} focusId={focusId} />

        {/* Stations */}
        {stations.map((s) => (
          <Marker
            key={s.id}
            position={[s.location.lat, s.location.lon]}
            icon={stationIcon(stationStatusColor(s.status))}
          >
            <Popup minWidth={260}>
              <div className="font-rajdhani text-xs text-bg-primary">
                <div className="mb-1 font-semibold">{s.id}</div>
                <div>Status: {s.status.toUpperCase()}</div>
                <div>
                  Location: {s.location.lat.toFixed(3)}°N, {s.location.lon.toFixed(3)}°E
                </div>
                <div className="mt-1">Sensors:</div>
                <ul className="ml-3 list-disc">
                  <li>Acoustic: {s.sensors.acoustic ? 'Active' : 'Offline'}</li>
                  <li>Visual: {s.sensors.visual ? 'Active' : 'Offline'}</li>
                  <li>RF: {s.sensors.rf ? 'Active' : 'Offline'}</li>
                </ul>
              </div>
            </Popup>
            {/* Coverage circle (mock radius 500m) */}
            <Circle
              center={[s.location.lat, s.location.lon]}
              radius={500}
              pathOptions={{ color: '#00ffff', weight: 1, fillOpacity: 0.08 }}
            />
          </Marker>
        ))}

        {/* Detections (UAVs) */}
        {detections.map((d) => {
          const color = threatColor(d.threat_level);
          return (
            <Marker
              key={d.id}
              position={[d.location.lat, d.location.lon]}
              icon={droneIcon(color, d.velocity.heading)}
            >
              <Popup minWidth={280}>
                <div className="font-rajdhani text-xs text-bg-primary">
                  <div className="mb-1 font-semibold">TARGET: {d.id}</div>
                  <div>Classification: {d.classification.model}</div>
                  <div>Threat Level: {d.threat_level.toUpperCase()}</div>
                  <div className="mt-1">
                    Position: {d.location.lat.toFixed(4)}°N, {d.location.lon.toFixed(4)}°E
                  </div>
                  <div>Altitude: {Math.round(d.altitude)} m AGL</div>
                  <div>Speed: {d.velocity.speed.toFixed(1)} m/s</div>
                  <div>Heading: {Math.round(d.velocity.heading)}°</div>
                  <div className="mt-1">Methods: {d.detection_methods.join(', ')}</div>
                </div>
              </Popup>
              {d.trail.length > 1 && (
                <Polyline
                  positions={d.trail.map((t) => [t.lat, t.lon])}
                  pathOptions={{ color, weight: 1, opacity: 0.7 }}
                />
              )}
              {focusId === d.id && (
                <Circle
                  center={[d.location.lat, d.location.lon]}
                  radius={300}
                  pathOptions={{ color: '#00ffff', weight: 3, opacity: 0.9 }}
                />
              )}
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}

function FocusController({ detections, focusId }: { detections: Detection[]; focusId: string | null }) {
  const map = useMap();
  if (!focusId) return null;
  const target = detections.find((d) => d.id === focusId);
  if (target) {
    map.flyTo([target.location.lat, target.location.lon], 15, { animate: true });
  }
  return null;
}
