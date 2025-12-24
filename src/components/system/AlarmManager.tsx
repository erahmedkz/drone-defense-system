// src/components/system/AlarmManager.tsx

import { useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';

interface AudioState {
  context: AudioContext;
  oscillator: OscillatorNode | null;
  gain: GainNode | null;
}

export function AlarmManager() {
  const activeCount = useSelector(
    (state: RootState) => state.detections.detections.filter((d) => d.status === 'active').length,
  );
  const audioEnabled = useSelector((state: RootState) => state.settings.alerts.audioEnabled);

  const audioRef = useRef<AudioState | null>(null);

  // Start tone
  const startAlarm = () => {
    if (!audioEnabled) return;
    if (typeof window === 'undefined' || typeof window.AudioContext === 'undefined') return;

    if (!audioRef.current) {
      const context = new AudioContext();
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = 'sawtooth';
      oscillator.frequency.value = 750; // Hz
      gain.gain.value = 0.03; // low volume
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start();
      audioRef.current = { context, oscillator, gain };
    } else if (audioRef.current.context.state === 'suspended') {
      void audioRef.current.context.resume();
    }
  };

  // Stop tone
  const stopAlarm = () => {
    if (!audioRef.current) return;
    const { oscillator, context } = audioRef.current;
    try {
      oscillator?.stop();
      context.close();
    } catch {
      // ignore
    }
    audioRef.current = null;
  };

  useEffect(() => {
    if (activeCount > 0 && audioEnabled) {
      startAlarm();
    } else {
      stopAlarm();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCount, audioEnabled]);

  useEffect(() => () => {
    stopAlarm();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}
