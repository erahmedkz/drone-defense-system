// src/components/agent/AgentAssistantButton.tsx
// Premium AI Assistant with draggable button and rich interface

import { useMemo, useState, useRef, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles, X, Shield, AlertTriangle, Radio, Target,
  Bot, Zap, Clock, ChevronRight
} from 'lucide-react';
import type { RootState } from '../../store';
import { useLanguage } from '../../hooks/useI18n';
import { getDroneAdvice } from '../../services/droneAdvisory';

export function AgentAssistantButton() {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [currentMessage, setCurrentMessage] = useState('');
  const dragRef = useRef<HTMLButtonElement>(null);
  const lang = useLanguage();

  const detections = useSelector((state: RootState) => state.detections.detections);
  const threatLevel = useSelector((state: RootState) => state.detections.threatLevel);
  const stations = useSelector((state: RootState) => state.stations.stations);
  const alerts = useSelector((state: RootState) => state.logs.alerts);
  const system = useSelector((state: RootState) => state.settings.system);

  const activeDetections = useMemo(
    () => detections.filter(d => d.status === 'active'),
    [detections]
  );

  const topDetection = useMemo(
    () => activeDetections[0] ?? null,
    [activeDetections]
  );

  const advice = useMemo(
    () => (topDetection ? getDroneAdvice(topDetection, system.language) : null),
    [topDetection, system.language]
  );

  const onlineStations = stations.filter((s) => s.status === 'online').length;

  // Typewriter effect for AI response
  useEffect(() => {
    if (open && advice?.headline && !currentMessage) {
      setIsTyping(true);
      let i = 0;
      const text = advice.headline;
      const interval = setInterval(() => {
        setCurrentMessage(text.slice(0, i + 1));
        i++;
        if (i >= text.length) {
          clearInterval(interval);
          setIsTyping(false);
        }
      }, 30);
      return () => clearInterval(interval);
    }
  }, [open, advice?.headline, currentMessage]);

  // Reset message when closing
  useEffect(() => {
    if (!open) {
      setCurrentMessage('');
    }
  }, [open]);

  // Mouse drag handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    if (!dragRef.current) return;
    setIsDragging(true);
    const startX = e.clientX - position.x;
    const startY = e.clientY - position.y;

    const handleMouseMove = (e: MouseEvent) => {
      const newX = e.clientX - startX;
      const newY = e.clientY - startY;

      // Constrain to viewport
      const maxX = window.innerWidth - 60;
      const maxY = window.innerHeight - 60;

      setPosition({
        x: Math.max(-window.innerWidth + 80, Math.min(maxX - window.innerWidth + 80, newX)),
        y: Math.max(-window.innerHeight + 80, Math.min(maxY - window.innerHeight + 80, newY))
      });
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  const handleClick = () => {
    if (!isDragging) {
      setOpen(v => !v);
    }
  };

  const getThreatColor = () => {
    switch (threatLevel) {
      case 'critical': return 'from-red-500 to-red-600';
      case 'high': return 'from-orange-500 to-orange-600';
      case 'moderate': return 'from-yellow-500 to-yellow-600';
      case 'low': return 'from-green-500 to-green-600';
      default: return 'from-cyan-500 to-green-500';
    }
  };

  const getThreatGlow = () => {
    switch (threatLevel) {
      case 'critical': return 'shadow-[0_0_25px_rgba(239,68,68,0.6)]';
      case 'high': return 'shadow-[0_0_25px_rgba(249,115,22,0.6)]';
      case 'moderate': return 'shadow-[0_0_20px_rgba(234,179,8,0.5)]';
      default: return 'shadow-[0_0_20px_rgba(0,255,65,0.5)]';
    }
  };

  const title = lang === 'ru' ? 'ИИ‑Ассистент' : 'AI Assistant';

  return (
    <>
      {/* Floating Button with Drag Support */}
      <motion.button
        ref={dragRef}
        type="button"
        onClick={handleClick}
        onMouseDown={handleMouseDown}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        style={{
          right: 16 - position.x,
          bottom: 16 - position.y,
        }}
        className={`fixed z-50 flex h-14 w-14 cursor-move items-center justify-center rounded-full bg-gradient-to-br ${getThreatColor()} ${getThreatGlow()} transition-shadow hover:scale-105`}
        title={`${title} (Drag to move)`}
      >
        <div className="absolute inset-0 animate-ping rounded-full bg-white/20" />
        <Bot className="relative z-10 h-7 w-7 text-white" />

        {/* Status indicator */}
        {activeDetections.length > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
            {activeDetections.length}
          </span>
        )}
      </motion.button>

      {/* AI Assistant Panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            style={{
              right: 16 - position.x,
              bottom: 80 - position.y,
            }}
            className="fixed z-50 w-[380px] overflow-hidden rounded-2xl border border-border-active bg-bg-secondary/95 backdrop-blur-xl shadow-[0_0_40px_rgba(0,255,65,0.3)]"
          >
            {/* Header */}
            <div className="relative overflow-hidden bg-gradient-to-r from-bg-tertiary to-bg-secondary px-4 py-4">
              <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAwIDEwIEwgNDAgMTAgTSAxMCAwIEwgMTAgNDAgTSAwIDIwIEwgNDAgMjAgTSAyMCAwIEwgMjAgNDAgTSAwIDMwIEwgNDAgMzAgTSAzMCAwIEwgMzAgNDAiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzAwZmY0MTEwIiBzdHJva2Utd2lkdGg9IjEiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ3JpZCkiLz48L3N2Zz4=')] opacity-30" />
              <div className="relative flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${getThreatColor()}`}>
                    <Sparkles className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-orbitron text-sm font-bold tracking-wider text-text-primary">
                      {title}
                    </h3>
                    <div className="flex items-center gap-1 text-xs text-text-accent">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-green" />
                      {lang === 'ru' ? 'Онлайн' : 'Online'}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setOpen(false)}
                  className="rounded-lg p-2 text-text-secondary hover:bg-bg-primary hover:text-text-primary"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="max-h-[60vh] overflow-y-auto px-4 py-4">
              {/* Status Overview */}
              <div className="mb-4 grid grid-cols-2 gap-3">
                <StatusCard
                  icon={<Shield className="h-4 w-4" />}
                  label={lang === 'ru' ? 'Уровень угрозы' : 'Threat Level'}
                  value={threatLevel.toUpperCase()}
                  color={threatLevel === 'all_clear' ? 'green' : threatLevel === 'critical' ? 'red' : 'yellow'}
                />
                <StatusCard
                  icon={<Target className="h-4 w-4" />}
                  label={lang === 'ru' ? 'Активные цели' : 'Active Targets'}
                  value={activeDetections.length.toString()}
                  color={activeDetections.length > 0 ? 'red' : 'green'}
                />
                <StatusCard
                  icon={<Radio className="h-4 w-4" />}
                  label={lang === 'ru' ? 'Станции' : 'Stations'}
                  value={`${onlineStations}/${stations.length}`}
                  color={onlineStations === stations.length ? 'green' : 'yellow'}
                />
                <StatusCard
                  icon={<AlertTriangle className="h-4 w-4" />}
                  label={lang === 'ru' ? 'Алерты' : 'Alerts'}
                  value={alerts.length.toString()}
                  color={alerts.length > 0 ? 'orange' : 'green'}
                />
              </div>

              {/* AI Analysis */}
              {topDetection && advice && (
                <div className="mb-4 rounded-xl border border-cyan/30 bg-gradient-to-br from-cyan/10 to-transparent p-4">
                  <div className="mb-3 flex items-center gap-2">
                    <Zap className="h-4 w-4 text-cyan" />
                    <span className="text-xs font-bold uppercase tracking-wider text-cyan">
                      {lang === 'ru' ? 'Анализ ИИ' : 'AI Analysis'}
                    </span>
                  </div>

                  <div className="mb-3 flex items-center gap-3 rounded-lg bg-bg-tertiary p-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red/20">
                      <Target className="h-5 w-5 text-red" />
                    </div>
                    <div className="flex-1">
                      <div className="text-xs text-text-secondary">
                        {lang === 'ru' ? 'Приоритетная цель' : 'Priority Target'}
                      </div>
                      <div className="font-bold text-text-primary">{topDetection.id}</div>
                    </div>
                    <div className={`rounded-full px-2 py-1 text-[10px] font-bold uppercase ${topDetection.threat_level === 'critical' ? 'bg-red/20 text-red' :
                      topDetection.threat_level === 'high' ? 'bg-orange/20 text-orange' :
                        'bg-yellow/20 text-yellow'
                      }`}>
                      {topDetection.threat_level}
                    </div>
                  </div>

                  <div className="mb-2 text-sm text-text-primary">
                    {isTyping ? currentMessage : advice.headline}
                    {isTyping && <span className="animate-pulse">▊</span>}
                  </div>

                  <div className="space-y-2">
                    {advice.primaryActions.map((action, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1 + 0.5 }}
                        className="flex items-center gap-2 rounded-lg bg-bg-primary/50 px-3 py-2 text-xs"
                      >
                        <ChevronRight className="h-3 w-3 text-text-accent" />
                        <span className="text-text-secondary">{action}</span>
                      </motion.div>
                    ))}
                  </div>

                  {advice.notes && (
                    <p className="mt-3 text-[11px] text-text-secondary italic">
                      💡 {advice.notes}
                    </p>
                  )}
                </div>
              )}

              {/* No Active Targets */}
              {!topDetection && (
                <div className="rounded-xl border border-green/30 bg-gradient-to-br from-green/10 to-transparent p-4 text-center">
                  <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-green/20">
                    <Shield className="h-6 w-6 text-green" />
                  </div>
                  <h4 className="mb-1 font-bold text-green">
                    {lang === 'ru' ? 'Воздушное пространство чистое' : 'Airspace Clear'}
                  </h4>
                  <p className="text-xs text-text-secondary">
                    {lang === 'ru'
                      ? 'Активных угроз не обнаружено. Система продолжает мониторинг.'
                      : 'No active threats detected. System continues monitoring.'}
                  </p>
                </div>
              )}

              {/* Quick Stats */}
              <div className="mt-4 flex items-center justify-between rounded-lg bg-bg-tertiary px-4 py-3 text-xs">
                <div className="flex items-center gap-2 text-text-secondary">
                  <Clock className="h-4 w-4" />
                  {lang === 'ru' ? 'Последнее обновление' : 'Last update'}
                </div>
                <div className="font-mono text-text-primary">
                  {new Date().toLocaleTimeString()}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="border-t border-border-default px-4 py-3">
              <div className="flex items-center justify-center gap-2 text-[10px] text-text-secondary">
                <Bot className="h-3 w-3" />
                <span>Powered by DDS AI Advisory System v2.1</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

interface StatusCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  color: 'green' | 'yellow' | 'orange' | 'red';
}

function StatusCard({ icon, label, value, color }: StatusCardProps) {
  const colorClasses = {
    green: 'border-green/30 text-green',
    yellow: 'border-yellow/30 text-yellow',
    orange: 'border-orange/30 text-orange',
    red: 'border-red/30 text-red',
  };

  return (
    <div className={`rounded-lg border ${colorClasses[color]} bg-bg-tertiary/50 p-3`}>
      <div className="mb-1 flex items-center gap-2 text-text-secondary">
        {icon}
        <span className="text-[10px] uppercase tracking-wider">{label}</span>
      </div>
      <div className={`text-lg font-bold ${colorClasses[color].split(' ')[1]}`}>
        {value}
      </div>
    </div>
  );
}
