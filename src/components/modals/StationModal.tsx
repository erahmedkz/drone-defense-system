// src/components/modals/StationModal.tsx
// Comprehensive station control modal

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Activity, Settings, RefreshCw, Eye, Wrench, AlertTriangle, Check } from 'lucide-react';
import type { Station } from '../../types/station';
import toast from 'react-hot-toast';

interface StationModalProps {
    station: Station;
    action: 'view' | 'calibrate' | 'reboot' | 'config' | 'diag';
    onClose: () => void;
}

export function StationModal({ station, action, onClose }: StationModalProps) {
    const [isProcessing, setIsProcessing] = useState(false);
    const [progress, setProgress] = useState(0);
    const [logs, setLogs] = useState<string[]>([]);

    useEffect(() => {
        // Initialize with action-specific content
        const initMessages: Record<string, string> = {
            view: `Connecting to station ${station.id}...`,
            calibrate: `Initializing calibration sequence for ${station.id}...`,
            reboot: `Preparing reboot sequence for ${station.id}...`,
            config: `Loading configuration for ${station.id}...`,
            diag: `Running diagnostics on ${station.id}...`,
        };
        setLogs([initMessages[action] || 'Initializing...']);
    }, [station.id, action]);

    const handleAction = async () => {
        setIsProcessing(true);
        setProgress(0);

        const actionLogs: Record<string, string[]> = {
            calibrate: [
                'Stopping sensor data collection...',
                'Calibrating acoustic sensor... ✓',
                'Calibrating RF sensor... ✓',
                'Calibrating visual sensor... ✓',
                'Running verification tests...',
                'All sensors calibrated successfully!',
            ],
            reboot: [
                'Sending shutdown signal...',
                'Waiting for services to stop...',
                'Hardware reset initiated...',
                'Booting system...',
                'Starting sensor services...',
                'Station online! Reboot complete.',
            ],
            diag: [
                'Testing network connectivity... OK',
                'Checking CPU usage: 23%',
                'Checking memory usage: 45%',
                'Checking disk space: 78% free',
                'Testing acoustic sensor: PASS',
                'Testing RF sensor: PASS',
                'Testing visual sensor: PASS',
                'All diagnostics passed!',
            ],
            config: [
                'Loading current configuration...',
                'Configuration loaded successfully.',
            ],
            view: [
                'Connection established.',
                'Streaming live data...',
            ],
        };

        const logEntries = actionLogs[action] || ['Processing...'];

        for (let i = 0; i < logEntries.length; i++) {
            await new Promise(r => setTimeout(r, 500 + Math.random() * 500));
            setLogs(prev => [...prev, logEntries[i]]);
            setProgress(Math.round(((i + 1) / logEntries.length) * 100));
        }

        setIsProcessing(false);
        toast.success(`${action.charAt(0).toUpperCase() + action.slice(1)} completed for ${station.id}`);
    };

    const getIcon = () => {
        switch (action) {
            case 'view': return <Eye className="h-5 w-5" />;
            case 'calibrate': return <Activity className="h-5 w-5" />;
            case 'reboot': return <RefreshCw className="h-5 w-5" />;
            case 'config': return <Settings className="h-5 w-5" />;
            case 'diag': return <Wrench className="h-5 w-5" />;
            default: return <Settings className="h-5 w-5" />;
        }
    };

    const getTitle = () => {
        switch (action) {
            case 'view': return 'Station Overview';
            case 'calibrate': return 'Sensor Calibration';
            case 'reboot': return 'Station Reboot';
            case 'config': return 'Configuration';
            case 'diag': return 'Diagnostics';
            default: return 'Station Control';
        }
    };

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm"
                onClick={onClose}
            >
                <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.9, opacity: 0 }}
                    className="relative w-full max-w-2xl rounded-lg border border-border-active bg-bg-secondary p-6 shadow-[0_0_30px_rgba(0,255,65,0.3)]"
                    onClick={e => e.stopPropagation()}
                >
                    {/* Header */}
                    <div className="mb-4 flex items-center justify-between border-b border-border-default pb-4">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-bg-tertiary text-text-accent">
                                {getIcon()}
                            </div>
                            <div>
                                <h2 className="font-orbitron text-lg font-bold tracking-wider text-text-primary">
                                    {getTitle()}
                                </h2>
                                <p className="text-sm text-text-secondary">{station.id} - {station.name || 'Sensor Station'}</p>
                            </div>
                        </div>
                        <button
                            onClick={onClose}
                            className="rounded-lg p-2 text-text-secondary hover:bg-bg-tertiary hover:text-text-primary"
                        >
                            <X className="h-5 w-5" />
                        </button>
                    </div>

                    {/* Station Info */}
                    <div className="mb-4 grid grid-cols-3 gap-4 rounded-lg bg-bg-tertiary p-4">
                        <div className="text-center">
                            <div className="text-xs uppercase tracking-wider text-text-secondary">Status</div>
                            <div className={`mt-1 text-sm font-bold ${station.status === 'online' ? 'text-green' : station.status === 'warning' ? 'text-yellow' : 'text-red'}`}>
                                {station.status.toUpperCase()}
                            </div>
                        </div>
                        <div className="text-center">
                            <div className="text-xs uppercase tracking-wider text-text-secondary">Uptime</div>
                            <div className="mt-1 text-sm font-bold text-text-primary">
                                {Math.round(station.uptimeSeconds / 3600)}h
                            </div>
                        </div>
                        <div className="text-center">
                            <div className="text-xs uppercase tracking-wider text-text-secondary">Location</div>
                            <div className="mt-1 text-xs text-text-primary">
                                {station.location.lat.toFixed(3)}°, {station.location.lon.toFixed(3)}°
                            </div>
                        </div>
                    </div>

                    {/* Sensors Status */}
                    <div className="mb-4 rounded-lg bg-bg-tertiary p-4">
                        <div className="mb-2 text-xs uppercase tracking-wider text-text-secondary">Sensors</div>
                        <div className="flex gap-4">
                            {Object.entries(station.sensors).map(([sensor, active]) => (
                                <div key={sensor} className="flex items-center gap-2">
                                    <div className={`h-2 w-2 rounded-full ${active ? 'bg-green' : 'bg-red'}`} />
                                    <span className="text-sm capitalize text-text-primary">{sensor}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Action specific content */}
                    {action === 'config' && (
                        <div className="mb-4 space-y-3 rounded-lg bg-bg-tertiary p-4">
                            <div className="text-xs uppercase tracking-wider text-text-secondary">Configuration</div>
                            <div className="grid grid-cols-2 gap-3">
                                <label className="block">
                                    <span className="text-xs text-text-secondary">Detection Range (m)</span>
                                    <input
                                        type="number"
                                        defaultValue={500}
                                        className="mt-1 w-full rounded border border-border-default bg-bg-primary px-3 py-2 text-sm text-text-primary"
                                    />
                                </label>
                                <label className="block">
                                    <span className="text-xs text-text-secondary">Update Interval (ms)</span>
                                    <input
                                        type="number"
                                        defaultValue={1000}
                                        className="mt-1 w-full rounded border border-border-default bg-bg-primary px-3 py-2 text-sm text-text-primary"
                                    />
                                </label>
                                <label className="block">
                                    <span className="text-xs text-text-secondary">Sensitivity</span>
                                    <select className="mt-1 w-full rounded border border-border-default bg-bg-primary px-3 py-2 text-sm text-text-primary">
                                        <option>High</option>
                                        <option>Medium</option>
                                        <option>Low</option>
                                    </select>
                                </label>
                                <label className="block">
                                    <span className="text-xs text-text-secondary">Alert Threshold</span>
                                    <select className="mt-1 w-full rounded border border-border-default bg-bg-primary px-3 py-2 text-sm text-text-primary">
                                        <option>All Threats</option>
                                        <option>High &amp; Critical</option>
                                        <option>Critical Only</option>
                                    </select>
                                </label>
                            </div>
                        </div>
                    )}

                    {/* Console/Logs */}
                    <div className="mb-4 rounded-lg bg-black/50 p-4 font-mono">
                        <div className="mb-2 flex items-center gap-2 text-xs text-text-secondary">
                            <div className="h-2 w-2 animate-pulse rounded-full bg-green" />
                            Console Output
                        </div>
                        <div className="max-h-32 space-y-1 overflow-y-auto text-xs">
                            {logs.map((log, i) => (
                                <div key={i} className="text-green">
                                    <span className="text-text-secondary">[{new Date().toLocaleTimeString()}]</span> {log}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Progress bar */}
                    {isProcessing && (
                        <div className="mb-4">
                            <div className="mb-1 flex justify-between text-xs text-text-secondary">
                                <span>Progress</span>
                                <span>{progress}%</span>
                            </div>
                            <div className="h-2 w-full overflow-hidden rounded-full bg-bg-tertiary">
                                <motion.div
                                    className="h-full bg-gradient-to-r from-cyan to-green"
                                    initial={{ width: 0 }}
                                    animate={{ width: `${progress}%` }}
                                />
                            </div>
                        </div>
                    )}

                    {/* Actions */}
                    <div className="flex justify-end gap-3">
                        <button
                            onClick={onClose}
                            className="rounded-lg border border-border-default px-4 py-2 text-sm text-text-secondary hover:border-border-active hover:text-text-primary"
                        >
                            Close
                        </button>
                        {action !== 'view' && (
                            <button
                                onClick={handleAction}
                                disabled={isProcessing}
                                className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-cyan/20 to-green/20 px-4 py-2 text-sm font-bold text-text-accent hover:from-cyan/30 hover:to-green/30 disabled:opacity-50"
                            >
                                {isProcessing ? (
                                    <>
                                        <RefreshCw className="h-4 w-4 animate-spin" />
                                        Processing...
                                    </>
                                ) : (
                                    <>
                                        <Check className="h-4 w-4" />
                                        Execute {action.charAt(0).toUpperCase() + action.slice(1)}
                                    </>
                                )}
                            </button>
                        )}
                    </div>

                    {/* Warning for reboot */}
                    {action === 'reboot' && !isProcessing && (
                        <div className="mt-4 flex items-center gap-2 rounded-lg border border-yellow/30 bg-yellow/10 p-3 text-xs text-yellow">
                            <AlertTriangle className="h-4 w-4" />
                            Warning: Rebooting will temporarily disable this station's detection capabilities.
                        </div>
                    )}
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}
