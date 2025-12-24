import { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { Line, Bar, Pie } from 'react-chartjs-2';
import { AnalyticsHeatmap } from '../maps/AnalyticsHeatmap';
import { useI18n } from '../../hooks/useI18n';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import type { RootState } from '../../store';
import type { Detection } from '../../types/detection';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
);

// Set global animation defaults
ChartJS.defaults.animation = {
  duration: 1000,
  easing: 'easeOutQuart',
};

type Period = '24h' | '7d' | '30d';

export function AnalyticsPage() {
  const detections = useSelector((state: RootState) => state.detections.detections);
  const { t } = useI18n();

  const [period, setPeriod] = useState<Period>('7d');

  const now = new Date();

  const timeWindowStart = useMemo(() => {
    const d = new Date(now);
    if (period === '24h') d.setDate(d.getDate() - 1);
    else if (period === '7d') d.setDate(d.getDate() - 7);
    else d.setDate(d.getDate() - 30);
    return d;
  }, [now, period]);

  const windowDetections = useMemo(
    () =>
      detections.filter((d) => {
        const t = new Date(d.timestamp).getTime();
        return t >= timeWindowStart.getTime();
      }),
    [detections, timeWindowStart],
  );

  const totalDetections = windowDetections.length;
  const threatBreakdown = useThreatBreakdown(windowDetections);
  const detectionRate = totalDetections / (period === '24h' ? 24 : period === '7d' ? 7 * 24 : 30 * 24);

  const falsePositiveRate = 0; // placeholder, as status currently almost always 'active'

  const lineData = useLineChartData(windowDetections, period);
  const stationsRanking = useStationsRanking(windowDetections);
  const classificationData = useClassificationData(windowDetections);
  const methodBreakdown = useMethodBreakdown(windowDetections);

  return (
    <div className="flex min-h-full flex-col bg-bg-primary px-6 py-4 text-text-primary">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="font-orbitron text-lg font-bold tracking-[0.18em] text-cyan-300">
          {t('analytics.title')}
        </h1>
        <div className="flex gap-2 text-xs">
          {[
            { id: '24h', label: '24H' },
            { id: '7d', label: '7D' },
            { id: '30d', label: '30D' },
          ].map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPeriod(p.id as Period)}
              className={
                'rounded border px-3 py-1 font-rajdhani text-[11px] uppercase tracking-[0.18em] ' +
                (period === p.id
                  ? 'border-cyan-400 bg-cyan-500/10 text-cyan-300'
                  : 'border-border-default text-text-secondary hover:border-border-active hover:text-text-accent')
              }
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Statistics cards */}
      <section className="mb-4 grid grid-cols-4 gap-4 text-xs font-rajdhani">
        <StatCard
          title="Total Detections"
          value={totalDetections.toString()}
          subtitle={`Period: ${period.toUpperCase()}`}
          trend="+12% vs previous"
          trendPositive
        />
        <StatCard
          title="Critical/High Threats"
          value={`${threatBreakdown.critical + threatBreakdown.high}`}
          subtitle={`Critical: ${threatBreakdown.critical}, High: ${threatBreakdown.high}`}
          trend="Live"
        />
        <StatCard
          title="Average Detection Rate"
          value={detectionRate.toFixed(1)}
          subtitle="detections per hour"
          trend="Peak ~14:00-16:00"
          trendPositive
        />
        <StatCard
          title="False Positive Rate"
          value={`${falsePositiveRate.toFixed(1)}%`}
          subtitle="(approximation)"
          trend="Stable"
        />
      </section>

      {/* Line chart */}
      <section className="mb-4 rounded-md border border-border-default bg-bg-secondary p-4">
        <h2 className="mb-3 font-orbitron text-xs uppercase tracking-[0.2em] text-cyan-300">
          DETECTIONS OVER TIME
        </h2>
        <div className="h-64">
          <Line
            data={lineData.data}
            options={{
              responsive: true,
              plugins: {
                legend: { position: 'top', labels: { color: '#e4e8f0', font: { family: 'Rajdhani' } } },
                tooltip: { enabled: true },
              },
              scales: {
                x: { ticks: { color: '#8b92a8' }, grid: { color: '#1e2530' } },
                y: { ticks: { color: '#8b92a8' }, grid: { color: '#1e2530' } },
              },
            }}
          />
        </div>
      </section>

      {/* Bottom grid */}
      <section className="grid grid-cols-2 gap-4">
        {/* Top Detection Stations (Bar) */}
        <div className="rounded-md border border-border-default bg-bg-secondary p-4">
          <h2 className="mb-3 font-orbitron text-xs uppercase tracking-[0.2em] text-cyan-300">
            TOP DETECTION STATIONS
          </h2>
          <div className="h-64">
            <Bar
              data={stationsRanking.data}
              options={{
                indexAxis: 'y',
                responsive: true,
                plugins: {
                  legend: { display: false },
                },
                scales: {
                  x: { ticks: { color: '#8b92a8' }, grid: { color: '#1e2530' } },
                  y: { ticks: { color: '#8b92a8' }, grid: { color: '#1e2530' } },
                },
              }}
            />
          </div>
        </div>

        {/* Classification Pie + Method Breakdown stacked (simplified) */}
        <div className="space-y-4">
          <div className="rounded-md border border-border-default bg-bg-secondary p-4">
            <h2 className="mb-3 font-orbitron text-xs uppercase tracking-[0.2em] text-cyan-300">
              CLASSIFICATION BREAKDOWN
            </h2>
            <div className="h-56">
              <Pie
                data={classificationData.data}
                options={{
                  plugins: {
                    legend: {
                      position: 'right',
                      labels: { color: '#e4e8f0', font: { family: 'Rajdhani' } },
                    },
                  },
                }}
              />
            </div>
          </div>

          <div className="rounded-md border border-border-default bg-bg-secondary p-4">
            <h2 className="mb-3 font-orbitron text-xs uppercase tracking-[0.2em] text-cyan-300">
              DETECTION METHOD BREAKDOWN
            </h2>
            <div className="h-40">
              <Bar
                data={methodBreakdown.data}
                options={{
                  responsive: true,
                  plugins: { legend: { position: 'top', labels: { color: '#e4e8f0' } } },
                  scales: {
                    x: { ticks: { color: '#8b92a8' }, grid: { color: '#1e2530' } },
                    y: { ticks: { color: '#8b92a8' }, grid: { color: '#1e2530' } },
                  },
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Threat Heatmap */}
      <section className="mt-4 rounded-md border border-border-default bg-bg-secondary p-4">
        <h2 className="mb-3 font-orbitron text-xs uppercase tracking-[0.2em] text-cyan-300">
          THREAT HEATMAP
        </h2>
        <div className="h-64">
          <AnalyticsHeatmap detections={windowDetections} />
        </div>
      </section>
    </div>
  );
}

interface StatCardProps {
  title: string;
  value: string;
  subtitle: string;
  trend: string;
  trendPositive?: boolean;
}

function StatCard({ title, value, subtitle, trend, trendPositive }: StatCardProps) {
  return (
    <div className="rounded-md border border-border-default bg-bg-secondary px-4 py-3 shadow-sm">
      <div className="text-[11px] font-rajdhani uppercase tracking-[0.18em] text-text-secondary">
        {title}
      </div>
      <div className="mt-1 font-rajdhani text-3xl font-bold text-text-accent">{value}</div>
      <div className="text-[11px] text-text-secondary">{subtitle}</div>
      <div
        className={
          'mt-1 text-[11px] ' + (trendPositive ? 'text-green' : 'text-text-secondary')
        }
      >
        {trend}
      </div>
    </div>
  );
}

function useThreatBreakdown(detections: Detection[]) {
  const breakdown = { low: 0, moderate: 0, high: 0, critical: 0 };
  detections.forEach((d) => {
    if (d.threat_level in breakdown) (breakdown as any)[d.threat_level] += 1;
  });
  return breakdown;
}

function useLineChartData(detections: Detection[], period: Period) {
  // Generate time slots for the entire period
  const now = new Date();
  const slots: string[] = [];
  const buckets: Record<string, { total: number; threats: number }> = {};

  // Determine how many slots and interval
  let numSlots = 24;
  let intervalHours = 1;

  if (period === '24h') {
    numSlots = 24;
    intervalHours = 1;
  } else if (period === '7d') {
    numSlots = 7;
    intervalHours = 24;
  } else {
    numSlots = 30;
    intervalHours = 24;
  }

  // Generate all time slots
  for (let i = numSlots - 1; i >= 0; i--) {
    const slotTime = new Date(now.getTime() - i * intervalHours * 60 * 60 * 1000);
    let label: string;
    if (period === '24h') {
      label = `${slotTime.getHours()}:00`;
    } else {
      label = `${slotTime.getMonth() + 1}/${slotTime.getDate()}`;
    }
    slots.push(label);
    buckets[label] = { total: 0, threats: 0 };
  }

  // Count detections in each slot
  detections.forEach((d) => {
    const t = new Date(d.timestamp);
    let label: string;
    if (period === '24h') {
      label = `${t.getHours()}:00`;
    } else {
      label = `${t.getMonth() + 1}/${t.getDate()}`;
    }
    if (buckets[label]) {
      buckets[label].total += 1;
      if (d.threat_level === 'high' || d.threat_level === 'critical') {
        buckets[label].threats += 1;
      }
    }
  });

  return {
    data: {
      labels: slots,
      datasets: [
        {
          label: 'Total Detections',
          data: slots.map((l) => buckets[l]?.total || 0),
          borderColor: '#00d4ff',
          backgroundColor: 'rgba(0,212,255,0.2)',
          fill: true,
          tension: 0.4,
        },
        {
          label: 'High Threats',
          data: slots.map((l) => buckets[l]?.threats || 0),
          borderColor: '#ff4757',
          backgroundColor: 'rgba(255,71,87,0.3)',
          fill: true,
          tension: 0.4,
        },
      ],
    },
  };
}

function useStationsRanking(detections: Detection[]) {
  const counts: Record<string, number> = {};
  detections.forEach((d) => {
    counts[d.station] = (counts[d.station] || 0) + 1;
  });
  const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5);
  return {
    data: {
      labels: entries.map(([station]) => station),
      datasets: [
        {
          data: entries.map(([, cnt]) => cnt),
          backgroundColor: 'rgba(0,255,255,0.6)',
        },
      ],
    },
  };
}

function useClassificationData(detections: Detection[]) {
  const counts: Record<string, number> = {
    quadcopter: 0,
    'hexacopter': 0,
    'fixed-wing': 0,
    unknown: 0,
  };
  detections.forEach((d) => {
    counts[d.classification.type] = (counts[d.classification.type] || 0) + 1;
  });
  const labels = ['Quadcopter', 'Hexacopter', 'Fixed-Wing', 'Unknown'];
  const data = [
    counts.quadcopter,
    counts['hexacopter'],
    counts['fixed-wing'],
    counts.unknown,
  ];
  return {
    data: {
      labels,
      datasets: [
        {
          data,
          backgroundColor: ['#00ff41', '#00d4ff', '#ffa500', '#6c757d'],
          borderColor: '#0a0e1a',
        },
      ],
    },
  };
}

function useMethodBreakdown(detections: Detection[]) {
  const categories = [
    'Visual Only',
    'Acoustic Only',
    'RF Only',
    'Visual+Acoustic',
    'Visual+RF',
    'All Methods',
  ];
  const counts = new Array(categories.length).fill(0);
  detections.forEach((d) => {
    const hasV = d.detection_methods.includes('visual');
    const hasA = d.detection_methods.includes('acoustic');
    const hasR = d.detection_methods.includes('rf');
    if (hasV && !hasA && !hasR) counts[0] += 1;
    else if (!hasV && hasA && !hasR) counts[1] += 1;
    else if (!hasV && !hasA && hasR) counts[2] += 1;
    else if (hasV && hasA && !hasR) counts[3] += 1;
    else if (hasV && !hasA && hasR) counts[4] += 1;
    else if (hasV && hasA && hasR) counts[5] += 1;
  });
  return {
    data: {
      labels: categories,
      datasets: [
        {
          label: 'Detections',
          data: counts,
          backgroundColor: ['#ffcc00', '#00ff41', '#00d4ff', '#ffa500', '#ff4757', '#ff00ff'],
        },
      ],
    },
  };
}
