// src/components/radar/RadarScope.tsx

import { useEffect, useMemo, useState } from 'react';
import type { Detection } from '../../types/detection';

interface RadarScopeProps {
  detections: Detection[];
}

const STATION_LAT = 51.128;
const STATION_LON = 71.43;
const MAX_DEGREES_RANGE = 0.05; // ~few km radius around station
const BEAM_WIDTH_DEG = 40; // visible window around sweep

function angularDiff(a: number, b: number): number {
  const diff = ((a - b + 540) % 360) - 180;
  return Math.abs(diff);
}

export function RadarScope({ detections }: RadarScopeProps) {
  const [angle, setAngle] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setAngle((prev) => (prev + 3) % 360); // ~4s per full rotation
    }, 20);
    return () => clearInterval(interval);
  }, []);

  const radius = 180; // SVG radius

  const targets = useMemo(() => {
    return detections
      .filter((d) => d.status === 'active')
      .slice(0, 24)
      .map((d) => {
        const threatWeight =
          d.threat_level === 'critical'
            ? 1
            : d.threat_level === 'high'
            ? 0.8
            : d.threat_level === 'moderate'
            ? 0.6
            : 0.4;

        // Compute bearing and range from reference station
        const dLat = d.location.lat - STATION_LAT;
        const dLon = d.location.lon - STATION_LON;
        const distanceDeg = Math.sqrt(dLat * dLat + dLon * dLon);
        const distanceNormRaw = Math.min(1, distanceDeg / MAX_DEGREES_RANGE);
        const distanceNorm = 0.1 + 0.9 * distanceNormRaw; // keep away from exact center

        const azimuthDeg = (Math.atan2(dLon, dLat) * 180) / Math.PI;
        const azimuth360 = (azimuthDeg + 360) % 360;
        const azimuthRad = (azimuth360 * Math.PI) / 180;
        const r = distanceNorm * (radius - 20);

        const x = radius + r * Math.sin(azimuthRad);
        const y = radius - r * Math.cos(azimuthRad);

        let color = '#ffffff';
        if (d.threat_level === 'low') color = '#00ff41';
        else if (d.threat_level === 'moderate') color = '#ffcc00';
        else if (d.threat_level === 'high') color = '#ff4757';
        else if (d.threat_level === 'critical') color = '#ff00ff';

        const size = 3 + threatWeight * 3;

        return { id: d.id, x, y, color, size, azimuth: azimuth360 };
      });
  }, [detections]);

  return (
    <div className="flex h-full w-full items-center justify-center bg-gradient-radial from-[#0a1520] to-[#030810]">
      <svg width={radius * 2} height={radius * 2} viewBox={`0 0 ${radius * 2} ${radius * 2}`}>
        {/* Grid circles */}
        {[0.25, 0.5, 0.75, 1].map((f, idx) => (
          <circle
            key={idx}
            cx={radius}
            cy={radius}
            r={radius * f}
            stroke="#123047"
            strokeWidth={1}
            fill="none"
          />
        ))}

        {/* Cardinal directions */}
        <text x={radius} y={20} textAnchor="middle" fill="#6c8a9f" fontSize="10">
          N
        </text>
        <text x={radius} y={radius * 2 - 10} textAnchor="middle" fill="#6c8a9f" fontSize="10">
          S
        </text>
        <text x={radius * 2 - 15} y={radius} textAnchor="middle" fill="#6c8a9f" fontSize="10">
          E
        </text>
        <text x={15} y={radius} textAnchor="middle" fill="#6c8a9f" fontSize="10">
          W
        </text>

        {/* Sweeping line */}
        <g transform={`rotate(${angle} ${radius} ${radius})`}>
          <line
            x1={radius}
            y1={radius}
            x2={radius}
            y2={20}
            stroke="#00ff41"
            strokeWidth={2}
            strokeOpacity={0.9}
          />
        </g>

        {/* Targets history (faint) */}
        {targets.map((t) => (
          <circle
            key={`${t.id}-trail`}
            cx={t.x}
            cy={t.y}
            r={t.size - 2}
            fill={t.color}
            fillOpacity={0.25}
          />
        ))}

        {/* Targets currently under beam */}
        {targets.map((t) => {
          const inBeam = angularDiff(t.azimuth, angle) <= BEAM_WIDTH_DEG / 2;
          if (!inBeam) return null;
          return (
            <circle
              key={t.id}
              cx={t.x}
              cy={t.y}
              r={t.size}
              fill={t.color}
              fillOpacity={0.95}
              stroke="#ffffff"
              strokeWidth={0.8}
            />
          );
        })}

        {/* Central station label */}
        <circle cx={radius} cy={radius} r={6} fill="#00ffff" />
        <text x={radius} y={radius + 18} textAnchor="middle" fill="#8b92a8" fontSize="10">
          STATION ALPHA
        </text>
      </svg>
    </div>
  );
}
