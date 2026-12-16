import { useEffect, useRef, useState } from 'react';

const STORAGE_KEY = 'vesolize-sound';

type ToneType = 'sine' | 'triangle' | 'square';

interface ToneOptions {
  type?: ToneType;
  gain?: number;
  slideTo?: number;
}

function readEnabled(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'on';
  } catch {
    return false;
  }
}

export function useSoundEffects() {
  const [soundEnabled, setSoundEnabled] = useState(readEnabled);
  const contextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, soundEnabled ? 'on' : 'off');
    } catch {
      // Ignore storage failures.
    }
  }, [soundEnabled]);

  const getContext = (): AudioContext | null => {
    if (!soundEnabled) return null;
    if (!contextRef.current) {
      if (typeof window === 'undefined' || !window.AudioContext) return null;
      contextRef.current = new AudioContext();
    }
    const context = contextRef.current;
    if (context.state === 'suspended') void context.resume();
    return context;
  };

  const tone = (frequency: number, duration: number, options: ToneOptions = {}) => {
    const context = getContext();
    if (!context) return;

    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const now = context.currentTime;

    oscillator.type = options.type ?? 'sine';
    oscillator.frequency.setValueAtTime(frequency, now);
    if (options.slideTo) {
      oscillator.frequency.exponentialRampToValueAtTime(options.slideTo, now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(options.gain ?? 0.035, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + duration + 0.02);
  };

  return {
    soundEnabled,
    toggleSound: () => setSoundEnabled((current) => !current),
    playStep: () => tone(680, 0.045, { type: 'triangle', gain: 0.025 }),
    playStepBack: () => tone(420, 0.055, { type: 'triangle', gain: 0.025 }),
    playStart: () => tone(440, 0.12, { type: 'sine', gain: 0.03, slideTo: 760 }),
    playPause: () => tone(620, 0.1, { type: 'sine', gain: 0.025, slideTo: 360 }),
    playReset: () => tone(240, 0.09, { type: 'triangle', gain: 0.025, slideTo: 180 }),
    playHalt: () => tone(180, 0.18, { type: 'square', gain: 0.02, slideTo: 120 }),
  };
}
