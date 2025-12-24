// src/components/pages/MissionLogsPage.tsx

import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import type { RootState } from '../../store';
import type { Detection } from '../../types/detection';
import { createIncidentFromDetection } from '../../store/incidentSlice';
import { setFocusedDetection } from '../../store/detectionSlice';
import { getSocket } from '../../services/websocket';
import toast from 'react-hot-toast';
import { useI18n } from '../../hooks/useI18n';

type SortKey = 'timestamp' | 'id' | 'station' | 'type' | 'threat' | 'status';

type SortDirection = 'asc' | 'desc';

interface Filters {
  search: string;
  threat: 'all' | 'low' | 'moderate' | 'high' | 'critical';
  status: 'all' | 'active' | 'resolved' | 'false_positive';
  station: 'all' | string;
  method: 'all' | 'visual' | 'acoustic' | 'rf';
}

const PAGE_SIZE_OPTIONS = [20, 50, 100] as const;

export function MissionLogsPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const { t } = useI18n();
  const detections = useSelector((state: RootState) => state.detections.detections);

  const [filters, setFilters] = useState<Filters>({
    search: '',
    threat: 'all',
    status: 'all',
    station: 'all',
    method: 'all',
  });
  const [sortKey, setSortKey] = useState<SortKey>('timestamp');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [pageSize, setPageSize] = useState<(typeof PAGE_SIZE_OPTIONS)[number]>(20);
  const [page, setPage] = useState(1);
  const [selectedDetection, setSelectedDetection] = useState<Detection | null>(null);
  const [analyticsDetection, setAnalyticsDetection] = useState<Detection | null>(null);
  const [focusedId, setFocusedId] = useState<string | null>(null);

  const stations = useMemo(
    () => Array.from(new Set(detections.map((d) => d.station))).sort(),
    [detections],
  );

  const filtered = useMemo(() => {
    return detections.filter((d) => {
      if (filters.search) {
        const s = filters.search.toLowerCase();
        const type = d.classification.type.toLowerCase();
        const typeAliases =
          type === 'quadcopter'
            ? ' quadrocopter multirotor '
            : type === 'hexacopter'
              ? ' multirotor '
              : type === 'fixed-wing'
                ? ' fixed wing fixedwing '
                : '';
        const combined = `${d.id} ${d.station} ${d.classification.model} ${type} ${typeAliases}`.toLowerCase();
        if (!combined.includes(s)) return false;
      }
      if (filters.threat !== 'all' && d.threat_level !== filters.threat) return false;
      if (filters.status !== 'all' && d.status !== filters.status) return false;
      if (filters.station !== 'all' && d.station !== filters.station) return false;
      if (
        filters.method !== 'all' &&
        !d.detection_methods.map((m) => m.toLowerCase()).includes(filters.method)
      )
        return false;
      return true;
    });
  }, [detections, filters]);

  const sorted = useMemo(() => {
    const copy = [...filtered];
    copy.sort((a, b) => {
      let av: string | number = '';
      let bv: string | number = '';
      switch (sortKey) {
        case 'timestamp':
          av = new Date(a.timestamp).getTime();
          bv = new Date(b.timestamp).getTime();
          break;
        case 'id':
          av = a.id;
          bv = b.id;
          break;
        case 'station':
          av = a.station;
          bv = b.station;
          break;
        case 'type':
          av = a.classification.type;
          bv = b.classification.type;
          break;
        case 'threat':
          av = threatRank(a.threat_level);
          bv = threatRank(b.threat_level);
          break;
        case 'status':
          av = a.status;
          bv = b.status;
          break;
        default:
          av = 0;
          bv = 0;
      }
      if (av < bv) return sortDirection === 'asc' ? -1 : 1;
      if (av > bv) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
    return copy;
  }, [filtered, sortKey, sortDirection]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paged = sorted.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  useEffect(() => {
    const locState = (location as any)?.state as { focusDetectionId?: string } | undefined;
    if (locState && locState.focusDetectionId) {
      setFocusedId(locState.focusDetectionId);
      const target = detections.find((d) => d.id === locState.focusDetectionId) || null;
      if (target) {
        setSelectedDetection(target);
      }
    }
  }, [location, detections]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDirection('asc');
    }
  };

  const handleExportCSV = () => {
    const header = [
      'Detection ID',
      'Timestamp',
      'Station',
      'Type',
      'Threat Level',
      'Latitude',
      'Longitude',
      'Altitude',
      'Speed',
      'Heading',
      'Detection Method',
      'Status',
    ];
    const rows = sorted.map((d) => [
      d.id,
      d.timestamp,
      d.station,
      d.classification.type,
      d.threat_level,
      d.location.lat,
      d.location.lon,
      d.altitude,
      d.velocity.speed,
      d.velocity.heading,
      d.detection_methods.join('+'),
      d.status,
    ]);
    const csv = [header, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'mission_logs.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleExportJSON = () => {
    const blob = new Blob([JSON.stringify(sorted, null, 2)], {
      type: 'application/json;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'mission_logs.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex min-h-full flex-col bg-bg-primary text-text-primary">
      {/* Filters bar */}
      <section className="border-b border-border-default bg-bg-secondary px-3 py-3 sm:px-6">
        <h1 className="mb-2 font-orbitron text-base font-bold tracking-[0.18em] text-cyan-300 sm:text-lg">
          {t('logs.title')}
        </h1>
        <div className="flex flex-wrap items-end gap-2 text-xs font-rajdhani sm:gap-4">
          <div className="flex w-full flex-col gap-1 sm:w-auto">
            <label className="text-[11px] uppercase tracking-[0.18em] text-text-secondary">
              Search
            </label>
            <input
              className="w-full rounded border border-border-default bg-bg-primary px-2 py-1 text-xs text-text-primary outline-none focus:border-border-active focus:shadow-[0_0_10px_rgba(0,255,65,0.3)] sm:min-w-[220px]"
              placeholder="ID, drone type, station"
              value={filters.search}
              onChange={(e) => {
                setFilters((f) => ({ ...f, search: e.target.value }));
                setPage(1);
              }}
            />
          </div>

          <Select
            label="Threat Level"
            value={filters.threat}
            onChange={(v) => {
              setFilters((f) => ({ ...f, threat: v as Filters['threat'] }));
              setPage(1);
            }}
            options={[
              { value: 'all', label: 'All' },
              { value: 'critical', label: 'Critical' },
              { value: 'high', label: 'High' },
              { value: 'moderate', label: 'Moderate' },
              { value: 'low', label: 'Low' },
            ]}
          />

          <Select
            label="Status"
            value={filters.status}
            onChange={(v) => {
              setFilters((f) => ({ ...f, status: v as Filters['status'] }));
              setPage(1);
            }}
            options={[
              { value: 'all', label: 'All' },
              { value: 'active', label: 'Active' },
              { value: 'resolved', label: 'Resolved' },
              { value: 'false_positive', label: 'False Positive' },
            ]}
          />

          <Select
            label="Station"
            value={filters.station}
            onChange={(v) => {
              setFilters((f) => ({ ...f, station: v as Filters['station'] }));
              setPage(1);
            }}
            options={[
              { value: 'all', label: 'All' },
              ...stations.map((s) => ({ value: s, label: s })),
            ]}
          />

          <Select
            label="Method"
            value={filters.method}
            onChange={(v) => {
              setFilters((f) => ({ ...f, method: v as Filters['method'] }));
              setPage(1);
            }}
            options={[
              { value: 'all', label: 'All' },
              { value: 'visual', label: 'Visual' },
              { value: 'acoustic', label: 'Acoustic' },
              { value: 'rf', label: 'RF' },
            ]}
          />

          <div className="ml-auto flex gap-2">
            <button
              type="button"
              className="rounded border border-border-default px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-text-secondary hover:border-border-active hover:text-text-accent"
              onClick={() => setFilters({ search: '', threat: 'all', status: 'all', station: 'all', method: 'all' })}
            >
              Reset
            </button>
            <button
              type="button"
              className="rounded bg-green px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-bg-primary shadow-[0_0_20px_rgba(0,255,65,0.5)] hover:bg-[#00d436]"
              onClick={handleExportCSV}
            >
              Export CSV
            </button>
            <button
              type="button"
              className="rounded border border-cyan-400 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-cyan-300 hover:bg-cyan-500/10"
              onClick={handleExportJSON}
            >
              Export JSON
            </button>
          </div>
        </div>
      </section>

      {/* Table */}
      <section className="flex flex-1 flex-col bg-bg-primary px-2 py-3 sm:px-4 sm:py-4">
        <div className="flex items-center justify-between pb-2 text-xs text-text-secondary">
          <div>
            Showing <span className="text-text-primary">{paged.length}</span> of{' '}
            <span className="text-text-primary">{sorted.length}</span> detections
          </div>
          <div className="flex items-center gap-2">
            <span>Rows per page:</span>
            <select
              className="rounded border border-border-default bg-bg-secondary px-2 py-1 text-xs text-text-primary"
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value) as (typeof PAGE_SIZE_OPTIONS)[number]);
                setPage(1);
              }}
            >
              {PAGE_SIZE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto overflow-y-hidden rounded-md border border-border-default bg-bg-secondary">
          <table className="min-w-[800px] border-collapse text-xs font-rajdhani md:min-w-full">
            <thead className="bg-bg-tertiary text-[11px] uppercase tracking-[0.18em] text-cyan-300">
              <tr>
                <Th>#</Th>
                <Th sortable sortKey="id" currentKey={sortKey} direction={sortDirection} onSort={handleSort}>
                  Detection ID
                </Th>
                <Th
                  sortable
                  sortKey="timestamp"
                  currentKey={sortKey}
                  direction={sortDirection}
                  onSort={handleSort}
                >
                  Timestamp
                </Th>
                <Th
                  sortable
                  sortKey="station"
                  currentKey={sortKey}
                  direction={sortDirection}
                  onSort={handleSort}
                >
                  Station
                </Th>
                <Th
                  sortable
                  sortKey="type"
                  currentKey={sortKey}
                  direction={sortDirection}
                  onSort={handleSort}
                >
                  Type
                </Th>
                <Th
                  sortable
                  sortKey="threat"
                  currentKey={sortKey}
                  direction={sortDirection}
                  onSort={handleSort}
                >
                  Threat
                </Th>
                <Th>Method</Th>
                <Th
                  sortable
                  sortKey="status"
                  currentKey={sortKey}
                  direction={sortDirection}
                  onSort={handleSort}
                >
                  Status
                </Th>
                <Th>Actions</Th>
              </tr>
            </thead>
            <tbody>
              {paged.map((d, idx) => (
                <tr
                  key={d.id}
                  className={
                    (idx % 2 === 0 ? 'bg-bg-secondary' : 'bg-[#12161f] hover:bg-[#181d29]') + (focusedId === d.id ? ' ring-2 ring-cyan-500' : '')
                  }
                >
                  <td className="px-2 py-2 text-center text-[11px] text-text-secondary">
                    {(currentPage - 1) * pageSize + idx + 1}
                  </td>
                  <td
                    className="cursor-pointer px-2 py-2 text-cyan-300 hover:underline"
                    onClick={() => setSelectedDetection(d)}
                  >
                    {d.id}
                  </td>
                  <td className="px-2 py-2 text-text-secondary">
                    {new Date(d.timestamp).toLocaleString()}
                  </td>
                  <td className="px-2 py-2 text-text-primary">{d.station}</td>
                  <td className="px-2 py-2 text-text-secondary">{d.classification.type}</td>
                  <td className="px-2 py-2">
                    <ThreatBadge level={d.threat_level} />
                  </td>
                  <td className="px-2 py-2 text-lg">
                    {d.detection_methods.includes('visual') && <span title="Visual">👁️</span>}{' '}
                    {d.detection_methods.includes('acoustic') && <span title="Acoustic">🔊</span>}{' '}
                    {d.detection_methods.includes('rf') && <span title="RF">📡</span>}
                  </td>
                  <td className="px-2 py-2 text-sm">
                    <StatusBadge status={d.status} />
                  </td>
                  <td className="px-2 py-2 text-lg">
                    <button
                      type="button"
                      className="mr-1 rounded border border-border-default px-2 py-0.5 text-[10px] text-text-secondary hover:border-cyan-400 hover:text-cyan-300"
                      onClick={() => setSelectedDetection(d)}
                    >
                      👁️
                    </button>
                    <button
                      type="button"
                      className="mr-1 rounded border border-border-default px-2 py-0.5 text-[10px] text-text-secondary hover:border-cyan-400 hover:text-cyan-300"
                      onClick={() => setAnalyticsDetection(d)}
                    >
                      📊
                    </button>
                    <button
                      type="button"
                      className="rounded border border-border-default px=2 py-0.5 text-[10px] text-text-secondary hover:border-cyan-400 hover:text-cyan-300"
                      onClick={() => {
                        navigate('/');
                        const socket = getSocket();
                        if (socket && socket.connected) {
                          socket.emit('map.focus_detection', { detectionId: d.id });
                        }
                        dispatch(setFocusedDetection(d.id));
                        toast.success('Opening map and focusing detection');
                      }}
                    >
                      📍
                    </button>
                  </td>
                </tr>
              ))}
              {paged.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-4 py-6 text-center text-text-secondary">
                    No detections match current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="mt-3 flex items-center justify-between text-xs text-text-secondary">
          <div>
            Page <span className="text-text-primary">{currentPage}</span> /{' '}
            <span className="text-text-primary">{totalPages}</span>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              className="rounded border border-border-default px-2 py-1 hover:border-border-active disabled:opacity-40"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
            >
              Prev
            </button>
            <button
              type="button"
              className="rounded border border-border-default px-2 py-1 hover:border-border-active disabled:opacity-40"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
            >
              Next
            </button>
          </div>
        </div>
      </section>

      {selectedDetection && (
        <DetectionModal
          detection={selectedDetection}
          onClose={() => setSelectedDetection(null)}
          navigate={navigate}
        />
      )}
      {analyticsDetection && (
        <DetectionAnalyticsModal
          detection={analyticsDetection}
          onClose={() => setAnalyticsDetection(null)}
        />
      )}
    </div>
  );
}

function threatRank(level: Detection['threat_level']) {
  switch (level) {
    case 'critical':
      return 4;
    case 'high':
      return 3;
    case 'moderate':
      return 2;
    case 'low':
      return 1;
    default:
      return 0;
  }
}

interface ThProps {
  children: React.ReactNode;
  sortable?: boolean;
  sortKey?: SortKey;
  currentKey?: SortKey;
  direction?: SortDirection;
  onSort?: (key: SortKey) => void;
}

function Th({ children, sortable, sortKey, currentKey, direction, onSort }: ThProps) {
  const isActive = sortable && sortKey === currentKey;
  return (
    <th
      className={
        'px-3 py-2 text-left ' +
        (sortable ? 'cursor-pointer select-none hover:bg-[#22293a]' : '')
      }
      onClick={() => sortable && sortKey && onSort && onSort(sortKey)}
    >
      <span className="inline-flex items-center gap-1">
        {children}
        {sortable && sortKey && (
          <span className="text-[10px]">
            {isActive ? (direction === 'asc' ? '▲' : '▼') : '◇'}
          </span>
        )}
      </span>
    </th>
  );
}

interface SelectProps {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}

function Select({ label, value, options, onChange }: SelectProps) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-[11px] uppercase tracking-[0.18em] text-text-secondary">
        {label}
      </label>
      <select
        className="min-w-[140px] rounded border border-border-default bg-bg-primary px-2 py-1 text-xs text-text-primary outline-none focus:border-border-active focus:shadow-[0_0_10px_rgba(0,255,65,0.3)]"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function ThreatBadge({ level }: { level: Detection['threat_level'] }) {
  let cls = '';
  let text = level.toUpperCase();
  switch (level) {
    case 'critical':
      cls = 'bg-red text-white';
      break;
    case 'high':
      cls = 'bg-orange text-white';
      break;
    case 'moderate':
      cls = 'bg-yellow text-bg-primary';
      break;
    case 'low':
      cls = 'bg-green text-bg-primary';
      break;
    default:
      cls = 'bg-bg-tertiary text-text-secondary';
  }
  return (
    <span
      className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${cls}`}
    >
      {text}
    </span>
  );
}

function StatusBadge({ status }: { status: Detection['status'] }) {
  let text = '';
  let cls = '';
  if (status === 'active') {
    text = 'Active';
    cls = 'text-red';
  } else if (status === 'resolved') {
    text = 'Resolved';
    cls = 'text-green';
  } else {
    text = 'False Positive';
    cls = 'text-text-secondary';
  }
  return <span className={`text-[11px] font-semibold ${cls}`}>{text}</span>;
}

interface DetectionModalProps {
  detection: Detection;
  onClose: () => void;
  navigate: (path: string) => void;
}

function DetectionModal({ detection, onClose, navigate }: DetectionModalProps) {
  const firstDetected = new Date(detection.timestamp);
  const dispatch = useDispatch();

  // Get current detection data from store to reflect real-time updates
  const currentDetection = useSelector((state: RootState) =>
    state.detections.detections.find(d => d.id === detection.id)
  ) || detection;

  const handleCreateIncident = () => {
    // Only dispatch locally - this already checks for duplicates
    dispatch(createIncidentFromDetection({ detection: currentDetection }));
    toast.success('Incident created successfully');
    onClose();
  };

  const markHostile = () => {
    console.log('Marking detection as hostile:', currentDetection.id);
    const socket = getSocket();
    if (socket) {
      console.log('Sending WebSocket event: detection.update_status');
      socket.emit('detection.update_status', { id: currentDetection.id, status: 'active' });
      toast.success('Detection marked as hostile');
    } else {
      console.error('WebSocket not connected');
      toast.error('WebSocket not connected');
    }
  };

  const markResolved = () => {
    const socket = getSocket();
    if (socket) {
      socket.emit('detection.update_status', { id: currentDetection.id, status: 'resolved' });
      toast.success('Detection marked as neutralized');
    } else {
      toast.error('WebSocket not connected');
    }
  };

  const markFriendly = () => {
    const socket = getSocket();
    if (socket) {
      socket.emit('detection.update_status', { id: currentDetection.id, status: 'false_positive' });
      toast.success('Detection marked as friendly');
    } else {
      toast.error('WebSocket not connected');
    }
  };
  const lastUpdate = new Date();
  const durationMs = lastUpdate.getTime() - firstDetected.getTime();
  const durationMin = Math.floor(durationMs / 60000);
  const durationSec = Math.floor((durationMs % 60000) / 1000);
  const durationStr = `${durationMin} min ${durationSec} sec`;

  const handleExport = () => {
    const exportData = {
      detection: currentDetection,
      exportTimestamp: new Date().toISOString(),
      exportedBy: 'system',
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: 'application/json;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `detection_${currentDetection.id}_export.json`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('Detection data exported');
  };

  const handleMap = () => {
    // Set focused detection BEFORE navigating
    dispatch(setFocusedDetection(currentDetection.id));

    // Emit event to focus the map on this detection
    const socket = getSocket();
    if (socket && socket.connected) {
      socket.emit('map.focus_detection', { detectionId: currentDetection.id });
    }

    // Close modal first, then navigate
    onClose();

    // Navigate to command center
    setTimeout(() => {
      navigate('/');
    }, 50);

    toast.success(`Focusing on detection ${currentDetection.id}`);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="max-h-[90vh] w-[800px] overflow-y-auto rounded-md border border-border-active bg-bg-secondary p-6 shadow-[0_0_30px_rgba(0,255,65,0.3)]">
        <div className="mb-4 flex items-center justify-between border-b border-border-default pb-3">
          <h2 className="font-orbitron text-sm font-bold tracking-[0.2em] text-cyan-300">
            DETECTION DETAILS: {currentDetection.id}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded border border-border-default px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-text-secondary hover:border-border-danger hover:text-border-danger"
          >
            Close
          </button>
        </div>

        <div className="space-y-4 text-xs font-rajdhani">
          {/* GENERAL INFORMATION */}
          <Section title="GENERAL INFORMATION">
            <Row label="Detection ID" value={currentDetection.id} />
            <Row label="First Detected" value={firstDetected.toLocaleString()} />
            <Row label="Last Update" value={lastUpdate.toLocaleString()} />
            <Row label="Duration" value={durationStr} />
            <Row label="Status" value={<StatusBadge status={currentDetection.status} />} />
          </Section>

          {/* CLASSIFICATION */}
          <Section title="CLASSIFICATION">
            <Row label="Type" value={currentDetection.classification.type} />
            <Row label="Model" value={currentDetection.classification.model} />
            <Row
              label="Confidence"
              value={`${Math.round(currentDetection.classification.confidence * 100)}%`}
            />
            <Row label="Threat Level" value={<ThreatBadge level={currentDetection.threat_level} />} />
          </Section>

          {/* LOCATION & MOVEMENT */}
          <Section title="LOCATION & MOVEMENT">
            <Row
              label="Current Position"
              value={`${currentDetection.location.lat.toFixed(4)}°N, ${currentDetection.location.lon.toFixed(4)}°E`}
            />
            <Row label="Altitude" value={`${Math.round(currentDetection.altitude)} m AGL`} />
            <Row label="Speed" value={`${currentDetection.velocity.speed.toFixed(1)} m/s`} />
            <Row label="Heading" value={`${Math.round(currentDetection.velocity.heading)}°`} />
          </Section>

          {/* DETECTION METHODS */}
          <Section title="DETECTION METHODS">
            <Row
              label="Visual Detection"
              value={currentDetection.detection_methods.includes('visual') ? 'Yes' : 'No'}
            />
            <Row
              label="Acoustic Detection"
              value={currentDetection.detection_methods.includes('acoustic') ? 'Yes' : 'No'}
            />
            <Row label="RF Detection" value={currentDetection.detection_methods.includes('rf') ? 'Yes' : 'No'} />
          </Section>

          {/* STATION INFORMATION */}
          <Section title="STATION INFORMATION">
            <Row label="Detecting Station" value={currentDetection.station} />
          </Section>

          {/* ACTIONS */}
          <Section title="ACTIONS">
            <div className="flex flex-wrap gap-2">
              <ModalButton label="Mark as Hostile" onClick={markHostile} />
              <ModalButton label="Mark Neutralized" onClick={markResolved} />
              <ModalButton label="Mark as Friendly" onClick={markFriendly} />
              <ModalButton label="Create Incident" onClick={handleCreateIncident} />
              <ModalButton label="Export" onClick={handleExport} />
              <ModalButton label="Map" onClick={handleMap} />
            </div>
          </Section>
        </div>
      </div>
    </div>
  );
}

function DetectionAnalyticsModal({ detection, onClose }: { detection: Detection; onClose: () => void }) {
  const trail = detection.trail;
  const width = 600;
  const height = 240;
  const lats = trail.map((t) => t.lat);
  const lons = trail.map((t) => t.lon);
  const minLat = Math.min(...lats, detection.location.lat);
  const maxLat = Math.max(...lats, detection.location.lat);
  const minLon = Math.min(...lons, detection.location.lon);
  const maxLon = Math.max(...lons, detection.location.lon);
  const pad = 0.0005;
  const latSpan = Math.max(maxLat - minLat, pad);
  const lonSpan = Math.max(maxLon - minLon, pad);
  const points = [
    ...trail,
    detection.location,
  ].map((p) => {
    const x = ((p.lon - minLon) / lonSpan) * (width - 40) + 20;
    const y = height - (((p.lat - minLat) / latSpan) * (height - 40) + 20);
    return `${x},${y}`;
  });

  const confidence = Math.round(detection.classification.confidence * 100);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="w-[760px] rounded-md border border-border-active bg-bg-secondary p-6 shadow-[0_0_30px_rgba(0,255,65,0.3)]">
        <div className="mb-4 flex items-center justify-between border-b border-border-default pb-3">
          <h2 className="font-orbitron text-sm font-bold tracking-[0.2em] text-cyan-300">
            ANALYTICS: {detection.id}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded border border-border-default px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-text-secondary hover:border-border-danger hover:text-border-danger"
          >
            Close
          </button>
        </div>

        <div className="space-y-4 text-xs font-rajdhani text-text-secondary">
          <section>
            <div className="mb-1 text-[11px] uppercase tracking-[0.18em]">Path (trail)</div>
            <svg width={width} height={height} className="rounded border border-border-default bg-bg-primary">
              <polyline points={points.join(' ')} fill="none" stroke="#00ff41" strokeWidth="2" />
              <circle cx={points.length ? Number(points[points.length - 1].split(',')[0]) : 0} cy={points.length ? Number(points[points.length - 1].split(',')[1]) : 0} r="4" fill="#ff4757" />
            </svg>
          </section>

          <section>
            <div className="mb-1 text-[11px] uppercase tracking-[0.18em]">Classification Confidence</div>
            <div className="h-3 w-full rounded bg-bg-primary">
              <div className="h-3 rounded bg-green" style={{ width: `${confidence}%` }} />
            </div>
            <div className="mt-1 text-text-primary">{confidence}%</div>
          </section>

          <section className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-[11px] uppercase tracking-[0.18em]">Threat Level</div>
              <div className="mt-1"><ThreatBadge level={detection.threat_level} /></div>
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-[0.18em]">Status</div>
              <div className="mt-1"><StatusBadge status={detection.status} /></div>
            </div>
          </section>

          <section className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-[11px] uppercase tracking-[0.18em]">Trail Points</div>
              <div className="mt-1 text-text-primary">{trail.length}</div>
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-[0.18em]">Current Speed</div>
              <div className="mt-1 text-text-primary">{detection.velocity.speed.toFixed(1)} m/s</div>
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-[0.18em]">Altitude</div>
              <div className="mt-1 text-text-primary">{Math.round(detection.altitude)} m AGL</div>
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-[0.18em]">Methods</div>
              <div className="mt-1 text-text-primary">{detection.detection_methods.join(', ')}</div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="mb-1 border-b border-border-active pb-1 font-orbitron text-[11px] uppercase tracking-[0.2em] text-text-accent">
        {title}
      </h3>
      <div className="space-y-1 text-[11px] text-text-secondary">{children}</div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex gap-2">
      <div className="w-40 text-[11px] uppercase tracking-[0.16em] text-text-secondary">
        {label}:
      </div>
      <div className="flex-1 text-text-primary">{value}</div>
    </div>
  );
}

interface ModalButtonProps {
  label: string;
  onClick?: () => void;
}

import { useDemoAction } from '../../hooks/useDemoAction';

function ModalButton({ label, onClick }: ModalButtonProps) {
  const demoAction = useDemoAction();
  const handler = onClick || demoAction;
  return (
    <button
      type="button"
      onClick={handler}
      className="rounded border border-border-default px-3 py-1 text-[10px] uppercase tracking-[0.18em] text-text-secondary hover:border-border-active hover:text-text-accent"
    >
      {label}
    </button>
  );
}

