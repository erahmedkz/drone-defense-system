// src/components/pages/IncidentsPage.tsx

import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../../store';
import type { Incident, IncidentSeverity, IncidentStatus, IncidentNote, IncidentUpdate } from '../../types/incident';
import { addIncident, updateIncident, addNoteToIncident, addUpdateToIncident } from '../../store/incidentSlice';
import toast from 'react-hot-toast';
import { useI18n } from '../../hooks/useI18n';

export function IncidentsPage() {
  const incidents = useSelector((state: RootState) => state.incidents.incidents);
  const dispatch = useDispatch();
  const { t } = useI18n();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<IncidentStatus | 'all'>('all');
  const [severityFilter, setSeverityFilter] = useState<IncidentSeverity | 'all'>('all');
  const [typeFilter, setTypeFilter] = useState<Incident['type'] | 'all'>('all');
  const [search, setSearch] = useState('');

  const filtered = incidents.filter((inc) => {
    if (statusFilter !== 'all' && inc.status !== statusFilter) return false;
    if (severityFilter !== 'all' && inc.severity !== severityFilter) return false;
    if (typeFilter !== 'all' && inc.type !== typeFilter) return false;
    if (search) {
      const s = search.toLowerCase();
      const text = `${inc.id} ${inc.description} ${inc.location?.lat ?? ''} ${inc.location?.lon ?? ''}`.toLowerCase();
      if (!text.includes(s)) return false;
    }
    return true;
  });

  const selectedIncident = selectedId
    ? incidents.find((inc) => inc.id === selectedId) || null
    : null;

  if (selectedIncident) {
    return (
      <IncidentDetailView incident={selectedIncident} onBack={() => setSelectedId(null)} />
    );
  }

  return (
    <div className="flex min-h-full flex-col bg-bg-primary px-6 py-4 text-text-primary">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="font-orbitron text-lg font-bold tracking-[0.18em] text-cyan-300">
          {t('incidents.title')}
        </h1>
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="rounded bg-green px-4 py-1.5 text-[11px] font-rajdhani font-semibold uppercase tracking-[0.18em] text-bg-primary shadow-[0_0_20px_rgba(0,255,65,0.5)] hover:bg-[#00d436]"
        >
          + {t('incidents.create')}
        </button>
      </div>

      {/* Filters */}
      <section className="mb-4 flex flex-wrap items-end gap-3 text-xs font-rajdhani">
        <div className="flex flex-col gap-1">
          <label className="text-[11px] uppercase tracking-[0.18em] text-text-secondary">
            Search
          </label>
          <input
            className="w-64 rounded border border-border-default bg-bg-secondary px-2 py-1 text-xs text-text-primary outline-none focus:border-border-active"
            placeholder="ID, description, location"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-[11px] uppercase tracking-[0.18em] text-text-secondary">
            Status
          </label>
          <select
            className="w-44 rounded border border-border-default bg-bg-secondary px-2 py-1 text-xs text-text-primary"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as IncidentStatus | 'all')}
          >
            <option value="all">All</option>
            <option value="open">Open</option>
            <option value="under_investigation">Under Investigation</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-[11px] uppercase tracking-[0.18em] text-text-secondary">
            Severity
          </label>
          <select
            className="w-40 rounded border border-border-default bg-bg-secondary px-2 py-1 text-xs text-text-primary"
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value as IncidentSeverity | 'all')}
          >
            <option value="all">All</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="critical">Critical</option>
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-[11px] uppercase tracking-[0.18em] text-text-secondary">
            Type
          </label>
          <select
            className="w-56 rounded border border-border-default bg-bg-secondary px-2 py-1 text-xs text-text-primary"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as Incident['type'] | 'all')}
          >
            <option value="all">All</option>
            <option value="unauthorized_uav">Unauthorized UAV</option>
            <option value="airspace_violation">Airspace Violation</option>
            <option value="near_miss">Near-Miss with Aircraft</option>
            <option value="suspicious_activity">Suspicious Activity</option>
            <option value="equipment_malfunction">Equipment Malfunction</option>
          </select>
        </div>
      </section>

      <section className="flex-1 overflow-y-auto">
        <div className="grid grid-cols-1 gap-4 2xl:grid-cols-2">
          {filtered.map((incident) => (
            <IncidentCard key={incident.id} incident={incident} onViewDetails={() => setSelectedId(incident.id)} onUpdate={(updated) => dispatch(updateIncident(updated))} />
          ))}
          {filtered.length === 0 && (
            <div className="rounded-md border border-border-default bg-bg-secondary p-4 text-xs text-text-secondary">
              No incidents yet. Use "Create Incident" or create from detection details.
            </div>
          )}
        </div>
      </section>

      {isModalOpen && <CreateIncidentModal onClose={() => setIsModalOpen(false)} onCreate={(inc) => dispatch(addIncident(inc))} />}
    </div>
  );
}

function IncidentCard({ incident, onViewDetails, onUpdate }: { incident: Incident; onViewDetails: () => void; onUpdate: (incident: Incident) => void }) {
  const statusLabel = statusToLabel(incident.status);
  const statusColor = statusToColor(incident.status);

  return (
    <div className="rounded-md border border-border-default bg-bg-secondary p-4 text-xs text-text-secondary shadow-sm">
      <div className="mb-2 flex items-center justify-between">
        <div className="font-orbitron text-[11px] uppercase tracking-[0.2em] text-text-primary">
          {incident.id}
        </div>
        <span className={`text-[11px] font-semibold ${statusColor}`}>{statusLabel}</span>
      </div>
      <div className="mb-1 text-[11px]">
        Type: <span className="text-text-primary">{typeToLabel(incident.type)}</span>
      </div>
      <div className="mb-1 text-[11px]">
        Severity: <SeverityBadge severity={incident.severity} />
      </div>
      {incident.location && (
        <div className="mb-1 text-[11px]">
          Location:{' '}
          <span className="text-text-primary">
            {incident.location.lat.toFixed(4)}°N, {incident.location.lon.toFixed(4)}°E
          </span>
        </div>
      )}
      {incident.detectionId && (
        <div className="mb-1 text-[11px]">
          Related Detection: <span className="text-cyan-300">{incident.detectionId}</span>
        </div>
      )}
      <div className="mt-2 max-h-24 overflow-hidden text-[11px] text-text-secondary">
        {incident.description}
      </div>
      <div className="mt-3 flex flex-wrap gap-2 text-[10px]">
        <IncidentButton label="View Details" onClick={onViewDetails} />
        <IncidentButton label="Add Update" />
        <IncidentButton label="Close Incident" onClick={() => onUpdate({ ...incident, status: 'closed', updatedAt: new Date().toISOString() })} />
      </div>
    </div>
  );
}

interface StatusUpdateModalProps {
  incident: Incident;
  onClose: () => void;
  onUpdate: (status: IncidentStatus) => void;
}

function StatusUpdateModal({ incident, onClose, onUpdate }: StatusUpdateModalProps) {
  const [status, setStatus] = useState<IncidentStatus>(incident.status);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="w-[400px] rounded-md border border-border-active bg-bg-secondary p-6 text-xs text-text-primary shadow-[0_0_30px_rgba(0,255,65,0.3)]">
        <div className="mb-4 flex items-center justify-between border-b border-border-default pb-3">
          <h2 className="font-orbitron text-sm font-bold tracking-[0.2em] text-cyan-300">
            UPDATE INCIDENT STATUS
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded border border-border-default px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-text-secondary hover:border-border-danger hover:text-border-danger"
          >
            Close
          </button>
        </div>

        <div className="space-y-3 font-rajdhani">
          <div>
            <label className="mb-1 block text-[11px] uppercase tracking-[0.18em] text-text-secondary">
              New Status
            </label>
            <select
              className="w-full rounded border border-border-default bg-bg-primary px-2 py-1 text-xs text-text-primary outline-none focus:border-border-active"
              value={status}
              onChange={(e) => setStatus(e.target.value as IncidentStatus)}
            >
              <option value="open">Open</option>
              <option value="under_investigation">Under Investigation</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
            </select>
          </div>

          <div className="mt-3 flex justify-end gap-2 text-[11px]">
            <button
              type="button"
              onClick={onClose}
              className="rounded border border-border-default px-3 py-1 uppercase tracking-[0.18em] text-text-secondary hover:border-border-danger hover:text-border-danger"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => onUpdate(status)}
              className="rounded bg-green px-3 py-1 font-semibold uppercase tracking-[0.18em] text-bg-primary hover:bg-[#00d436]"
            >
              Update
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface AssignModalProps {
  incident: Incident;
  onClose: () => void;
  onUpdate: (assignedTo: string) => void;
}

function AssignModal({ incident, onClose, onUpdate }: AssignModalProps) {
  const [assignedTo, setAssignedTo] = useState(incident.assignedTo || '');

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="w-[400px] rounded-md border border-border-active bg-bg-secondary p-6 text-xs text-text-primary shadow-[0_0_30px_rgba(0,255,65,0.3)]">
        <div className="mb-4 flex items-center justify-between border-b border-border-default pb-3">
          <h2 className="font-orbitron text-sm font-bold tracking-[0.2em] text-cyan-300">
            ASSIGN INCIDENT
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded border border-border-default px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-text-secondary hover:border-border-danger hover:text-border-danger"
          >
            Close
          </button>
        </div>

        <div className="space-y-3 font-rajdhani">
          <div>
            <label className="mb-1 block text-[11px] uppercase tracking-[0.18em] text-text-secondary">
              Assigned To
            </label>
            <input
              className="w-full rounded border border-border-default bg-bg-primary px-2 py-1 text-xs text-text-primary outline-none focus:border-border-active"
              value={assignedTo}
              onChange={(e) => setAssignedTo(e.target.value)}
              placeholder="Enter assignee name"
            />
          </div>

          <div className="mt-3 flex justify-end gap-2 text-[11px]">
            <button
              type="button"
              onClick={onClose}
              className="rounded border border-border-default px-3 py-1 uppercase tracking-[0.18em] text-text-secondary hover:border-border-danger hover:text-border-danger"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => onUpdate(assignedTo || 'Unassigned')}
              className="rounded bg-green px-3 py-1 font-semibold uppercase tracking-[0.18em] text-bg-primary hover:bg-[#00d436]"
            >
              Assign
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface IncidentButtonProps {
  label: string;
  onClick?: () => void;
}

function IncidentButton({ label, onClick }: IncidentButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded border border-border-default px-3 py-1 text-[10px] uppercase tracking-[0.18em] text-text-secondary hover:border-border-active hover:text-text-accent"
    >
      {label}
    </button>
  );
}

function SeverityBadge({ severity }: { severity: IncidentSeverity }) {
  let cls = '';
  switch (severity) {
    case 'critical':
      cls = 'bg-red text-white';
      break;
    case 'high':
      cls = 'bg-orange text-white';
      break;
    case 'medium':
      cls = 'bg-yellow text-bg-primary';
      break;
    case 'low':
      cls = 'bg-green text-bg-primary';
      break;
  }
  return (
    <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${cls}`}>
      {severity.toUpperCase()}
    </span>
  );
}

function statusToLabel(status: IncidentStatus): string {
  switch (status) {
    case 'open':
      return 'OPEN';
    case 'under_investigation':
      return 'UNDER INVESTIGATION';
    case 'resolved':
      return 'RESOLVED';
    case 'closed':
      return 'CLOSED';
    default:
      return 'UNKNOWN';
  }
}

function statusToColor(status: IncidentStatus): string {
  switch (status) {
    case 'open':
      return 'text-red';
    case 'under_investigation':
      return 'text-yellow';
    case 'resolved':
      return 'text-green';
    case 'closed':
      return 'text-text-secondary';
    default:
      return 'text-text-secondary';
  }
}

function typeToLabel(type: Incident['type']): string {
  switch (type) {
    case 'unauthorized_uav':
      return 'Unauthorized UAV';
    case 'airspace_violation':
      return 'Airspace Violation';
    case 'near_miss':
      return 'Near-Miss with Aircraft';
    case 'suspicious_activity':
      return 'Suspicious Activity';
    case 'equipment_malfunction':
      return 'Equipment Malfunction';
    default:
      return type;
  }
}

// Detail view

function IncidentDetailView({
  incident,
  onBack,
}: {
  incident: Incident;
  onBack: () => void;
}) {
  const dispatch = useDispatch();
  const auth = useSelector((state: RootState) => state.auth);
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [updateModalOpen, setUpdateModalOpen] = useState(false);
  const createdDate = new Date(incident.createdAt);

  const handleGenerateReport = () => {
    const report = {
      incident,
      generatedAt: new Date().toISOString(),
      generatedBy: auth.user?.email || 'Unknown',
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `incident_report_${incident.id}.json`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('Report generated and downloaded');
  };

  return (
    <div className="flex min-h-full flex-col bg-bg-primary px-6 py-4 text-xs text-text-primary">
      <button
        type="button"
        onClick={onBack}
        className="mb-3 inline-flex items-center rounded border border-border-default px-3 py-1 font-rajdhani text-[11px] uppercase tracking-[0.18em] text-text-secondary hover:border-border-active hover:text-text-accent"
      >
        ← Back to Incidents
      </button>

      <div className="rounded-md border border-border-default bg-bg-secondary p-4 shadow-sm">
        <div className="mb-3 border-b border-border-default pb-2">
          <h1 className="font-orbitron text-lg font-bold tracking-[0.2em] text-cyan-300">
            INCIDENT {incident.id}
          </h1>
          <div className="mt-1 flex flex-wrap items-center gap-3 text-[11px] text-text-secondary">
            <span>
              Status: <span className={statusToColor(incident.status)}>{statusToLabel(incident.status)}</span>
            </span>
            <span>
              Severity: <SeverityBadge severity={incident.severity} />
            </span>
            <span>
              Created: <span className="text-text-primary">{createdDate.toLocaleString()}</span>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="space-y-3">
            <SectionDetail title="INFORMATION">
              <RowDetail label="Type" value={typeToLabel(incident.type)} />
              <RowDetail label="Location" value={
                incident.location
                  ? `${incident.location.lat.toFixed(4)}°N, ${incident.location.lon.toFixed(4)}°E`
                  : 'Not specified'
              } />
              <RowDetail
                label="Related Detection"
                value={incident.detectionId || 'None'}
              />
              <RowDetail label="Assigned To" value={incident.assignedTo || 'Unassigned'} />
            </SectionDetail>

            <SectionDetail title="DESCRIPTION">
              <p className="whitespace-pre-line text-[11px] text-text-secondary">
                {incident.description}
              </p>
            </SectionDetail>

            <SectionDetail title="ATTACHMENTS">
              <p className="text-[11px] text-text-secondary">No attachments yet.</p>
            </SectionDetail>
          </div>

          <div className="space-y-3">
            <SectionDetail title="TIMELINE">
              <div className="max-h-32 space-y-1 overflow-y-auto text-[11px] text-text-secondary">
                <div>• {createdDate.toLocaleString()} - Incident created</div>
                {incident.updates?.map((update) => (
                  <div key={update.id}>• {new Date(update.createdAt).toLocaleString()} - {update.message} ({update.author})</div>
                ))}
                <div>• Current status: {statusToLabel(incident.status)}</div>
              </div>
            </SectionDetail>

            <SectionDetail title="NOTES">
              <div className="max-h-24 space-y-2 overflow-y-auto">
                {incident.notes && incident.notes.length > 0 ? (
                  incident.notes.map((note) => (
                    <div key={note.id} className="rounded bg-bg-tertiary p-2 text-[11px]">
                      <div className="text-text-primary">{note.text}</div>
                      <div className="mt-1 text-[10px] text-text-secondary">
                        — {note.author}, {new Date(note.createdAt).toLocaleString()}
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-[11px] text-text-secondary">No notes yet.</p>
                )}
              </div>
            </SectionDetail>

            <SectionDetail title="ACTIONS">
              <div className="flex flex-wrap gap-2 text-[10px]">
                <IncidentButton label="Update Status" onClick={() => setStatusModalOpen(true)} />
                <IncidentButton label="Assign to Another" onClick={() => setAssignModalOpen(true)} />
                <IncidentButton label="Add Note" onClick={() => setNoteModalOpen(true)} />
                <IncidentButton label="Add Update" onClick={() => setUpdateModalOpen(true)} />
                <IncidentButton label="Generate Report" onClick={handleGenerateReport} />
                <IncidentButton label="Close Incident" onClick={() => {
                  dispatch(updateIncident({ ...incident, status: 'closed', updatedAt: new Date().toISOString() }));
                  toast.success('Incident closed');
                }} />
              </div>
            </SectionDetail>
          </div>
        </div>
      </div>

      {statusModalOpen && <StatusUpdateModal incident={incident} onClose={() => setStatusModalOpen(false)} onUpdate={(status) => {
        dispatch(updateIncident({ ...incident, status, updatedAt: new Date().toISOString() }));
        setStatusModalOpen(false);
        toast.success('Status updated');
      }} />}

      {assignModalOpen && <AssignModal incident={incident} onClose={() => setAssignModalOpen(false)} onUpdate={(assignedTo) => {
        dispatch(updateIncident({ ...incident, assignedTo, updatedAt: new Date().toISOString() }));
        setAssignModalOpen(false);
        toast.success(`Assigned to ${assignedTo}`);
      }} />}

      {noteModalOpen && <AddNoteModal incident={incident} onClose={() => setNoteModalOpen(false)} onAdd={(note) => {
        dispatch(addNoteToIncident({ incidentId: incident.id, note }));
        setNoteModalOpen(false);
        toast.success('Note added');
      }} />}

      {updateModalOpen && <AddUpdateModal incident={incident} onClose={() => setUpdateModalOpen(false)} onAdd={(update) => {
        dispatch(addUpdateToIncident({ incidentId: incident.id, update }));
        setUpdateModalOpen(false);
        toast.success('Update added');
      }} />}
    </div>
  );
}

function SectionDetail({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="mb-1 border-b border-border-active pb-1 font-orbitron text-[11px] uppercase tracking-[0.2em] text-text-accent">
        {title}
      </h3>
      <div>{children}</div>
    </div>
  );
}

function RowDetail({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="mb-1 flex gap-2 text-[11px]">
      <div className="w-32 text-text-secondary">{label}:</div>
      <div className="flex-1 text-text-primary">{value}</div>
    </div>
  );
}

interface CreateIncidentModalProps {
  onClose: () => void;
  onCreate: (incident: Incident) => void;
}

function CreateIncidentModal({ onClose, onCreate }: CreateIncidentModalProps) {
  const [type, setType] = useState<Incident['type']>('unauthorized_uav');
  const [severity, setSeverity] = useState<IncidentSeverity>('high');
  const [description, setDescription] = useState('');

  const handleSubmit = () => {
    const now = new Date().toISOString();
    const incident: Incident = {
      id: `INC-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`,
      type,
      severity,
      status: 'open',
      createdAt: now,
      updatedAt: now,
      location: null,
      description: description || 'Manual incident entry',
      assignedTo: 'Unassigned',
    };
    onCreate(incident);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="w-[520px] rounded-md border border-border-active bg-bg-secondary p-6 text-xs text-text-primary shadow-[0_0_30px_rgba(0,255,65,0.3)]">
        <div className="mb-4 flex items-center justify-between border-b border-border-default pb-3">
          <h2 className="font-orbitron text-sm font-bold tracking-[0.2em] text-cyan-300">
            CREATE NEW INCIDENT
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded border border-border-default px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-text-secondary hover:border-border-danger hover:text-border-danger"
          >
            Close
          </button>
        </div>

        <div className="space-y-3 font-rajdhani">
          <div className="flex gap-3">
            <div className="flex-1">
              <label className="mb-1 block text-[11px] uppercase tracking-[0.18em] text-text-secondary">
                Incident Type
              </label>
              <select
                className="w-full rounded border border-border-default bg-bg-primary px-2 py-1 text-xs text-text-primary outline-none focus:border-border-active"
                value={type}
                onChange={(e) => setType(e.target.value as Incident['type'])}
              >
                <option value="unauthorized_uav">Unauthorized UAV</option>
                <option value="airspace_violation">Airspace Violation</option>
                <option value="near_miss">Near-Miss with Aircraft</option>
                <option value="suspicious_activity">Suspicious Activity</option>
                <option value="equipment_malfunction">Equipment Malfunction</option>
              </select>
            </div>
            <div className="w-40">
              <label className="mb-1 block text-[11px] uppercase tracking-[0.18em] text-text-secondary">
                Severity
              </label>
              <select
                className="w-full rounded border border-border-default bg-bg-primary px-2 py-1 text-xs text-text-primary outline-none focus:border-border-active"
                value={severity}
                onChange={(e) => setSeverity(e.target.value as IncidentSeverity)}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11px] uppercase tracking-[0.18em] text-text-secondary">
              Description
            </label>
            <textarea
              className="h-28 w-full resize-none rounded border border-border-default bg-bg-primary px-2 py-1 text-xs text-text-primary outline-none focus:border-border-active"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="mt-3 flex justify-end gap-2 text-[11px]">
            <button
              type="button"
              onClick={onClose}
              className="rounded border border-border-default px-3 py-1 uppercase tracking-[0.18em] text-text-secondary hover:border-border-danger hover:text-border-danger"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              className="rounded bg-green px-3 py-1 font-semibold uppercase tracking-[0.18em] text-bg-primary hover:bg-[#00d436]"
            >
              Create Incident
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface AddNoteModalProps {
  incident?: Incident;
  onClose: () => void;
  onAdd: (note: IncidentNote) => void;
}

function AddNoteModal({ onClose, onAdd }: AddNoteModalProps) {
  const [text, setText] = useState('');
  const auth = useSelector((state: RootState) => state.auth);

  const handleSubmit = () => {
    if (!text.trim()) return;
    const note: IncidentNote = {
      id: `NOTE-${Date.now()}`,
      text: text.trim(),
      author: auth.user?.email || 'Unknown',
      createdAt: new Date().toISOString(),
    };
    onAdd(note);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="w-[480px] rounded-md border border-border-active bg-bg-secondary p-6 text-xs text-text-primary shadow-[0_0_30px_rgba(0,255,65,0.3)]">
        <div className="mb-4 flex items-center justify-between border-b border-border-default pb-3">
          <h2 className="font-orbitron text-sm font-bold tracking-[0.2em] text-cyan-300">
            ADD NOTE
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded border border-border-default px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-text-secondary hover:border-border-danger hover:text-border-danger"
          >
            Close
          </button>
        </div>

        <div className="space-y-3 font-rajdhani">
          <div>
            <label className="mb-1 block text-[11px] uppercase tracking-[0.18em] text-text-secondary">
              Note
            </label>
            <textarea
              className="h-28 w-full resize-none rounded border border-border-default bg-bg-primary px-2 py-1 text-xs text-text-primary outline-none focus:border-border-active"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Enter your note..."
            />
          </div>

          <div className="mt-3 flex justify-end gap-2 text-[11px]">
            <button
              type="button"
              onClick={onClose}
              className="rounded border border-border-default px-3 py-1 uppercase tracking-[0.18em] text-text-secondary hover:border-border-danger hover:text-border-danger"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={!text.trim()}
              className="rounded bg-green px-3 py-1 font-semibold uppercase tracking-[0.18em] text-bg-primary hover:bg-[#00d436] disabled:opacity-50"
            >
              Add Note
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface AddUpdateModalProps {
  incident?: Incident;
  onClose: () => void;
  onAdd: (update: IncidentUpdate) => void;
}

function AddUpdateModal({ onClose, onAdd }: AddUpdateModalProps) {
  const [message, setMessage] = useState('');
  const auth = useSelector((state: RootState) => state.auth);

  const handleSubmit = () => {
    if (!message.trim()) return;
    const update: IncidentUpdate = {
      id: `UPDATE-${Date.now()}`,
      message: message.trim(),
      author: auth.user?.email || 'Unknown',
      createdAt: new Date().toISOString(),
    };
    onAdd(update);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="w-[480px] rounded-md border border-border-active bg-bg-secondary p-6 text-xs text-text-primary shadow-[0_0_30px_rgba(0,255,65,0.3)]">
        <div className="mb-4 flex items-center justify-between border-b border-border-default pb-3">
          <h2 className="font-orbitron text-sm font-bold tracking-[0.2em] text-cyan-300">
            ADD UPDATE
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded border border-border-default px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-text-secondary hover:border-border-danger hover:text-border-danger"
          >
            Close
          </button>
        </div>

        <div className="space-y-3 font-rajdhani">
          <div>
            <label className="mb-1 block text-[11px] uppercase tracking-[0.18em] text-text-secondary">
              Update Message
            </label>
            <textarea
              className="h-28 w-full resize-none rounded border border-border-default bg-bg-primary px-2 py-1 text-xs text-text-primary outline-none focus:border-border-active"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Describe the update..."
            />
          </div>

          <div className="mt-3 flex justify-end gap-2 text-[11px]">
            <button
              type="button"
              onClick={onClose}
              className="rounded border border-border-default px-3 py-1 uppercase tracking-[0.18em] text-text-secondary hover:border-border-danger hover:text-border-danger"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={!message.trim()}
              className="rounded bg-green px-3 py-1 font-semibold uppercase tracking-[0.18em] text-bg-primary hover:bg-[#00d436] disabled:opacity-50"
            >
              Add Update
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
