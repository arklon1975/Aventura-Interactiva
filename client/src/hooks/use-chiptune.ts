import { useCallback, useEffect, useRef, useState } from "react";

interface ChiptuneHandle {
  play: () => Promise<void>;
  pause: () => Promise<void>;
  stop: () => Promise<void>;
  setVolume: (v: number) => void;
  isPlaying: boolean;
  volume: number;
  supported: boolean;
}

// Sencillo generador chiptune (melodía en bucle) usando WebAudio API
export default function useChiptune(): ChiptuneHandle {
  const supported = typeof window !== "undefined" && (window.AudioContext || (window as any).webkitAudioContext);
  const ctxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const intervalRef = useRef<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.08);

  // Escala mayor sencilla en La menor "retro" (frecuencias en Hz)
  const melody = useRef<number[]>([
    440, 493.88, 523.25, 587.33, 659.25, 587.33, 523.25, 493.88,
    392, 440, 392, 329.63, 392, 493.88, 440, 329.63,
  ]);

  const ensureNodes = useCallback(async () => {
    if (!supported) return;
    if (!ctxRef.current) {
      const Ctx = (window.AudioContext || (window as any).webkitAudioContext) as new () => AudioContext;
      ctxRef.current = new Ctx();
    }
    const ctx = ctxRef.current;
    if (!oscRef.current || !gainRef.current) {
      gainRef.current = ctx!.createGain();
      gainRef.current.gain.value = volume;
      gainRef.current.connect(ctx!.destination);

      oscRef.current = ctx!.createOscillator();
      oscRef.current.type = "square";
      oscRef.current.connect(gainRef.current);
      oscRef.current.start();
    }
  }, [supported, volume]);

  const play = useCallback(async () => {
    if (!supported) return;
    await ensureNodes();
    const ctx = ctxRef.current!;
    if (ctx.state === "suspended") await ctx.resume();
    if (intervalRef.current !== null) {
      setIsPlaying(true);
      return;
    }
    // Programación rústica por pasos
    let step = 0;
    intervalRef.current = window.setInterval(() => {
      if (!oscRef.current) return;
      const freq = melody.current[step % melody.current.length];
      oscRef.current.frequency.setValueAtTime(freq, ctx.currentTime);
      step += 1;
    }, 220); // tempo
    setIsPlaying(true);
  }, [ensureNodes, supported]);

  const pause = useCallback(async () => {
    if (!supported || !ctxRef.current) return;
    await ctxRef.current.suspend();
    setIsPlaying(false);
  }, [supported]);

  const stop = useCallback(async () => {
    if (!supported) return;
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (oscRef.current) {
      try { oscRef.current.stop(); } catch {}
      oscRef.current.disconnect();
      oscRef.current = null;
    }
    if (gainRef.current) {
      try { gainRef.current.disconnect(); } catch {}
      gainRef.current = null;
    }
    if (ctxRef.current) {
      try { await ctxRef.current.close(); } catch {}
      ctxRef.current = null;
    }
    setIsPlaying(false);
  }, [supported]);

  const setVolumeSafe = useCallback((v: number) => {
    setVolume(v);
    if (gainRef.current) {
      gainRef.current.gain.value = v;
    }
  }, []);

  useEffect(() => {
    return () => { void stop(); };
  }, [stop]);

  return { play, pause, stop, setVolume: setVolumeSafe, isPlaying, volume, supported: Boolean(supported) };
}

