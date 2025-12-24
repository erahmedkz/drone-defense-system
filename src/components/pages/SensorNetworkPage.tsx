// src/components/pages/SensorNetworkPage.tsx

import { useState, useMemo } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import type { Station } from '../../types/station';
import { TacticalMap } from '../maps/TacticalMap';
import { StationModal } from '../modals/StationModal';
import { useI18n } from '../../hooks/useI18n';

type StationAction = 'view' | 'calibrate' | 'reboot' | 'config' | 'diag';

export function SensorNetworkPage() {
  const stations = useSelector((state: RootState) => state.stations.stations);
  const detections = useSelector((state: RootState) => state.detections.detections);
  const { t } = useI18n();

  const [selectedStation, setSelectedStation] = useState<Station | null>(null);
  const [selectedAction, setSelectedAction] = useState<StationAction | null>(null);

  const onlineCount = stations.filter((s) => s.status === 'online').length;
  const warningCount = stations.filter((s) => s.status === 'warning').length;
  const offlineCount = stations.filter((s) => s.status === 'offline').length;

  const networkHealth = useMemo(() => {
    if (stations.length === 0) return 0;
    return Math.round((onlineCount / stations.length) * 100);
  }, [stations.length, onlineCount]);

  const handleStationAction = (station: Station, action: StationAction) => {
    setSelectedStation(station);
    setSelectedAction(action);
  };

  const closeModal = () => {
    setSelectedStation(null);
    setSelectedAction(null);
  };

  return (
    <div className="flex min-h-full flex-col bg-bg-primary text-text-primary">
      {/* Network status overview */}
      <section className="border-b border-border-default bg-bg-secondary px-4 py-3 md:px-6">
        <h1 className="mb-2 font-orbitron text-base font-bold tracking-[0.18em] text-cyan-300 md:text-lg">
          {t('sensors.title')}
        </h1>
        <div className="grid grid-cols-1 gap-4 text-xs font-rajdhani sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {/* Network Health */}
          <div className="flex items-center gap-4 rounded-md border border-border-default bg-bg-tertiary/70 px-4 py-3">
            <div className="relative flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-full border-2 border-green md:h-16 md:w-16">
              <div
                className="text-sm font-bold text-green"
                aria-label="Network health percent"
              >
                {networkHealth}%
              </div>
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-[0.18em] text-text-secondary">
                Network Health
              </div>
              <div className="text-sm text-text-primary">
                {onlineCount} of {stations.length} stations online
              </div>
            </div>
          </div>

          {/* Sensor coverage */}
          <div className="rounded-md border border-border-default bg-bg-tertiary/70 px-4 py-3">
            <div className="mb-2 text-[11px] uppercase tracking-[0.18em] text-text-secondary">
              Sensor Coverage
            </div>
            <CoverageBar label="Visual" percent={80} />
            <CoverageBar label="Acoustic" percent={100} />
            <CoverageBar label="RF" percent={70} />
          </div>

          {/* Station Status */}
          <div className="rounded-md border border-border-default bg-bg-tertiary/70 px-4 py-3 sm:col-span-2 lg:col-span-1">
            <div className="mb-2 text-[11px] uppercase tracking-[0.18em] text-text-secondary">
              Station Status
            </div>
            <div className="flex flex-wrap gap-4 text-[11px] text-text-secondary sm:flex-col sm:gap-1">
              <div>
                🟢 Online: <span className="text-text-primary">{onlineCount}</span>
              </div>
              <div>
                🟡 Degraded: <span className="text-text-primary">{warningCount}</span>
              </div>
              <div>
                🔴 Offline: <span className="text-text-primary">{offlineCount}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Map + Station list */}
      <section className="flex flex-1 flex-col gap-4 p-4 lg:flex-row">
        {/* Stations map */}
        <div className="flex-1 rounded-md border border-border-default bg-bg-secondary p-2 lg:flex-[5]">
          <h2 className="mb-2 px-2 text-xs font-orbitron uppercase tracking-[0.2em] text-cyan-300">
            STATIONS MAP
          </h2>
          <div className="h-[300px] overflow-hidden rounded-md border border-border-default md:h-[400px] lg:h-[420px]">
            <TacticalMap detections={detections} stations={stations} />
          </div>
        </div>

        {/* Station list */}
        <div className="max-h-[500px] flex-1 overflow-y-auto rounded-md border border-border-default bg-bg-secondary p-3 lg:max-h-none lg:flex-[5]">
          <h2 className="mb-2 text-xs font-orbitron uppercase tracking-[0.2em] text-cyan-300">
            STATION LIST
          </h2>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 2xl:grid-cols-2">
            {stations.map((s) => (
              <StationCard
                key={s.id}
                station={s}
                onAction={(action) => handleStationAction(s, action)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Station Modal */}
      {selectedStation && selectedAction && (
        <StationModal
          station={selectedStation}
          action={selectedAction}
          onClose={closeModal}
        />
      )}
    </div>
  );
}

function CoverageBar({ label, percent }: { label: string; percent: number }) {
  return (
    <div className="mb-1">
      <div className="mb-1 flex justify-between text-[11px] text-text-secondary">
        <span>{label}</span>
        <span>{percent}%</span>
      </div>
      <div className="h-2 w-full rounded-full bg-bg-primary">
        <div
          className="h-2 rounded-full bg-gradient-to-r from-cyan to-blue"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

interface StationCardProps {
  station: Station;
  onAction: (action: StationAction) => void;
}

function StationCard({ station, onAction }: StationCardProps) {
  const statusColor =
    station.status === 'online'
      ? 'border-green'
      : station.status === 'warning'
        ? 'border-yellow'
        : 'border-red';

  return (
    <div
      className={`flex flex-col justify-between rounded-md border ${statusColor} bg-bg-tertiary/80 p-3 text-xs text-text-secondary shadow-sm transition-transform hover:-translate-y-[2px] hover:shadow-[0_0_20px_rgba(0,255,65,0.25)]`}
    >
      <div className="mb-2 flex items-center justify-between">
        <div className="font-orbitron text-[11px] uppercase tracking-[0.2em] text-text-primary">
          {station.id}
        </div>
        <div className="text-[11px] font-semibold">
          {station.status === 'online'
            ? '🟢 ONLINE'
            : station.status === 'warning'
              ? '🟡 DEGRADED'
              : '🔴 OFFLINE'}
        </div>
      </div>
      <div className="space-y-1">
        <div>
          Location: {station.location.lat.toFixed(3)}°N, {station.location.lon.toFixed(3)}°E
        </div>
        <div>Uptime: ~{Math.round(station.uptimeSeconds / 86400)} days</div>
        <div className="mt-2 text-[11px] uppercase tracking-[0.18em] text-text-secondary">
          Sensors
        </div>
        <ul className="ml-3 list-disc text-[11px]">
          <li>Visual: {station.sensors.visual ? 'Active' : 'Offline'}</li>
          <li>Acoustic: {station.sensors.acoustic ? 'Active' : 'Offline'}</li>
          <li>RF: {station.sensors.rf ? 'Active' : 'Offline'}</li>
        </ul>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <CardButton label="View" onClick={() => onAction('view')} variant="primary" />
        <CardButton label="Calibrate" onClick={() => onAction('calibrate')} />
        <CardButton label="Reboot" onClick={() => onAction('reboot')} variant="warning" />
        <CardButton label="Config" onClick={() => onAction('config')} />
        <CardButton label="Diag" onClick={() => onAction('diag')} />
      </div>
    </div>
  );
}

interface CardButtonProps {
  label: string;
  onClick?: () => void;
  variant?: 'default' | 'primary' | 'warning';
}

function CardButton({ label, onClick, variant = 'default' }: CardButtonProps) {
  const baseClass = "rounded border px-3 py-1 text-[10px] uppercase tracking-[0.18em] transition-all";
  const variants = {
    default: "border-border-default text-text-secondary hover:border-border-active hover:text-text-accent",
    primary: "border-cyan/50 text-cyan hover:border-cyan hover:bg-cyan/10",
    warning: "border-yellow/50 text-yellow hover:border-yellow hover:bg-yellow/10",
  };

  return (
    <button
      type="button"
      onClick={onClick}
      className={`${baseClass} ${variants[variant]}`}
    >
      {label}
    </button>
  );
}
