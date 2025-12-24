// src/components/dashboard/StatusBanner.tsx

import type { Station } from '../../types/station';
import type { ThreatLevel } from '../../types/detection';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { useI18n } from '../../hooks/useI18n';

interface StatusBannerProps {
  threatLevel: ThreatLevel | 'all_clear';
  activeCount: number;
  stations: Station[];
}

export function StatusBanner({ threatLevel, activeCount, stations }: StatusBannerProps) {
  const { t } = useI18n();

  const threatConfig: Record<ThreatLevel | 'all_clear', { label: string; color: string; pulse: boolean }> = {
    all_clear: { label: t('center.all_clear'), color: 'bg-green text-bg-primary', pulse: false },
    low: { label: t('threat.low'), color: 'bg-yellow text-bg-primary', pulse: false },
    moderate: { label: t('threat.moderate'), color: 'bg-orange text-bg-primary', pulse: false },
    high: { label: t('threat.high'), color: 'bg-red text-white', pulse: true },
    critical: { label: t('threat.critical'), color: 'bg-red text-white', pulse: true },
  };

  const cfg = threatConfig[threatLevel];
  const totalStations = stations.length;
  const onlineStations = stations.filter((s) => s.status === 'online').length;
  const detections = useSelector((state: RootState) => state.detections.detections);
  const now = new Date();
  const isToday = (ts: string) => {
    const d = new Date(ts);
    return (
      d.getFullYear() === now.getFullYear() &&
      d.getMonth() === now.getMonth() &&
      d.getDate() === now.getDate()
    );
  };
  const detectedToday = detections.filter((d) => isToday(d.timestamp)).length;
  const classifiedThreats = detections.filter(
    (d) => d.status === 'active' && (d.threat_level === 'high' || d.threat_level === 'critical')
  ).length;

  return (
    <section className="border-b border-border-default bg-gradient-to-r from-[#0f1419] to-[#1a1f2e] px-6 py-4 shadow-lg shadow-green-500/10">
      <div className="flex items-start justify-between gap-6">
        {/* Threat indicator */}
        <div className="flex items-center gap-4">
          <div
            className={`flex h-16 w-16 items-center justify-center rounded-full border-2 border-border-active shadow-[0_0_20px_rgba(0,255,65,0.4)] ${cfg.pulse ? 'animate-pulse' : ''
              }`}
          >
            <span className="font-orbitron text-xs tracking-[0.15em] text-text-accent">
              {t('center.threat_level').toUpperCase().split(' ')[0]}
            </span>
          </div>
          <div>
            <div className="mb-1 flex items-center gap-3">
              <span
                className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] ${cfg.color} ${cfg.pulse ? 'animate-pulse' : ''
                  }`}
              >
                {cfg.label}
              </span>
              <span className="text-xs font-rajdhani uppercase tracking-[0.18em] text-text-secondary">
                {activeCount > 0
                  ? `${t('center.active_detections')}: ${activeCount}`
                  : t('center.no_alerts')}
              </span>
            </div>
            <p className="text-[11px] font-rajdhani uppercase tracking-[0.18em] text-text-secondary">
              Real-time airspace monitoring · Multi-sensor fusion · Tactical overview
            </p>
          </div>
        </div>

        {/* Quick stats */}
        <div className="grid flex-1 grid-cols-4 gap-4">
          <QuickStatCard
            title={t('sensors.sensors_active').toUpperCase()}
            value={`${onlineStations}/${totalStations}`}
            caption={t('center.stations_online')}
          />
          <QuickStatCard
            title={t('analytics.total_detections').toUpperCase()}
            value={detectedToday.toString()}
            caption="Today"
          />
          <QuickStatCard
            title={t('analytics.critical_high').toUpperCase()}
            value={classifiedThreats.toString()}
            caption={t('common.active')}
          />
          <QuickStatCard
            title={t('sensors.network_health').toUpperCase()}
            value={`${Math.round((onlineStations / totalStations) * 100)}%`}
            caption={t('sensors.online')}
          />
        </div>
      </div>
    </section>
  );
}

interface QuickStatCardProps {
  title: string;
  value: string;
  caption: string;
}

function QuickStatCard({ title, value, caption }: QuickStatCardProps) {
  return (
    <div className="flex flex-col justify-between rounded-md border border-border-active/60 bg-bg-tertiary/70 px-4 py-3 shadow-[0_0_20px_rgba(0,255,65,0.15)]">
      <div className="mb-1 text-[11px] font-rajdhani uppercase tracking-[0.18em] text-text-secondary">
        {title}
      </div>
      <div className="font-rajdhani text-3xl font-bold text-text-accent">{value}</div>
      <div className="text-[11px] font-rajdhani uppercase tracking-[0.15em] text-text-secondary">
        {caption}
      </div>
    </div>
  );
}
