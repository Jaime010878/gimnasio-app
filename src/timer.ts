// Descanso basado en la hora de fin: sigue correcto aunque se bloquee la pantalla.
import { useEffect, useState } from 'react';

export interface Rest {
  end: number;
  total: number;
  label: string;
}

const KEY = 'descanso';
let audio: AudioContext | undefined;

/** Debe llamarse desde un toque para que el navegador permita el sonido. */
function unlockAudio() {
  audio ??= new AudioContext();
  void audio.resume();
}

function beep() {
  navigator.vibrate?.([200, 100, 200]);
  if (!audio) return;
  for (let i = 0; i < 3; i++) {
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    const at = audio.currentTime + i * 0.25;
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.4, at);
    gain.gain.exponentialRampToValueAtTime(0.001, at + 0.2);
    osc.connect(gain).connect(audio.destination);
    osc.start(at);
    osc.stop(at + 0.2);
  }
}

function load(): Rest | null {
  try {
    const r = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Rest | null;
    return r && r.end > Date.now() ? r : null;
  } catch {
    return null;
  }
}

export function useRestTimer() {
  const [rest, setRest] = useState<Rest | null>(load);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    if (rest) localStorage.setItem(KEY, JSON.stringify(rest));
    else localStorage.removeItem(KEY);
    if (!rest) return;
    const tick = () => {
      setNow(Date.now());
      if (Date.now() >= rest.end) {
        beep();
        setRest(null);
      }
    };
    tick();
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [rest]);

  // Mantiene la pantalla encendida mientras corre el descanso.
  const running = rest !== null;
  useEffect(() => {
    if (!running || !('wakeLock' in navigator)) return;
    let lock: WakeLockSentinel | undefined;
    let cancelled = false;
    const request = () => {
      if (document.visibilityState !== 'visible') return;
      navigator.wakeLock.request('screen').then(
        (l) => (cancelled ? void l.release() : (lock = l)),
        () => {},
      );
    };
    request();
    document.addEventListener('visibilitychange', request);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', request);
      void lock?.release();
    };
  }, [running]);

  return {
    rest,
    remaining: rest ? Math.max(0, Math.ceil((rest.end - now) / 1000)) : 0,
    start(seconds: number, label: string) {
      unlockAudio();
      setNow(Date.now());
      setRest({ end: Date.now() + seconds * 1000, total: seconds, label });
    },
    add(seconds: number) {
      unlockAudio();
      setRest((r) => r && { ...r, end: r.end + seconds * 1000, total: r.total + seconds });
    },
    skip: () => setRest(null),
  };
}

export const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
