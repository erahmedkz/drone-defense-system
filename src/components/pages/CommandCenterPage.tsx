// src/components/pages/CommandCenterPage.tsx

import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { TacticalMap } from '../maps/TacticalMap';
import { RadarScope } from '../radar/RadarScope';
import { ActiveAlerts } from '../dashboard/ActiveAlerts';
import { SystemLogTerminal } from '../dashboard/SystemLogTerminal';
import { StatusBanner } from '../dashboard/StatusBanner';

export function CommandCenterPage() {
  const detections = useSelector((state: RootState) => state.detections.detections);
  const stations = useSelector((state: RootState) => state.stations.stations);
  const alerts = useSelector((state: RootState) => state.logs.alerts);
  const logs = useSelector((state: RootState) => state.logs.logs);
  const threatLevel = useSelector((state: RootState) => state.detections.threatLevel);
  const activeCount = useSelector((state: RootState) => state.detections.activeCount);

  return (
    <div className="flex h-full flex-col bg-bg-primary overflow-auto">
      {/* STATUS BANNER */}
      <StatusBanner threatLevel={threatLevel} activeCount={activeCount} stations={stations} />

      {/* MAIN CONTENT: MAP + RADAR + ALERTS */}
      <div className="flex flex-1 flex-col gap-3 p-3 lg:flex-row lg:gap-4 lg:p-4">
        {/* LEFT: MAP */}
        <div className="min-h-[300px] flex-1 rounded-md border border-border-default bg-bg-secondary shadow-lg lg:min-h-0 lg:flex-[7]">
          <TacticalMap detections={detections} stations={stations} />
        </div>

        {/* RIGHT: RADAR + ALERTS */}
        <div className="flex flex-col gap-3 lg:flex-[3] lg:gap-4">
          {/* RADAR - Hidden on very small screens */}
          <div className="hidden h-[280px] rounded-md border border-border-default bg-bg-secondary p-3 shadow-lg sm:block sm:h-[320px] lg:h-[380px] lg:p-4">
            <RadarScope detections={detections} />
          </div>

          {/* ACTIVE ALERTS */}
          <div className="max-h-[250px] min-h-[150px] flex-1 overflow-hidden rounded-md border border-border-default bg-bg-secondary shadow-lg lg:max-h-none">
            <ActiveAlerts alerts={alerts} />
          </div>
        </div>
      </div>

      {/* SYSTEM LOG TERMINAL - Simplified on mobile */}
      <div className="h-[120px] border-t border-border-active bg-black p-3 sm:h-[150px] lg:h-[200px] lg:p-4">
        <SystemLogTerminal logs={logs} />
      </div>
    </div>
  );
}

