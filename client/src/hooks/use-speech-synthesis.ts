import { useCallback, useEffect, useMemo, useRef, useState } from "react";

export interface UseSpeechSynthesisOptions {
  preferredLangs?: string[];
  defaultRate?: number;
  defaultPitch?: number;
}

export interface UseSpeechSynthesisResult {
  supported: boolean;
  speaking: boolean;
  paused: boolean;
  voices: SpeechSynthesisVoice[];
  selectedVoice?: SpeechSynthesisVoice;
  rate: number;
  pitch: number;
  setVoice: (voice: SpeechSynthesisVoice | undefined) => void;
  setRate: (rate: number) => void;
  setPitch: (pitch: number) => void;
  speak: (text: string) => void;
  pause: () => void;
  resume: () => void;
  cancel: () => void;
}

export function useSpeechSynthesis(
  options: UseSpeechSynthesisOptions = {},
): UseSpeechSynthesisResult {
  const { preferredLangs = ["es-", "es_ES", "es-ES", "es-MX"], defaultRate = 1, defaultPitch = 1 } = options;

  const synthesis: SpeechSynthesis | undefined =
    typeof window !== "undefined" ? window.speechSynthesis : undefined;

  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<SpeechSynthesisVoice | undefined>(undefined);
  const [speaking, setSpeaking] = useState(false);
  const [paused, setPaused] = useState(false);
  const [rate, setRate] = useState(defaultRate);
  const [pitch, setPitch] = useState(defaultPitch);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const supported = typeof synthesis !== "undefined";

  const loadVoices = useCallback(() => {
    if (!supported) return;
    const list = synthesis!.getVoices();
    if (list.length > 0) {
      setVoices(list);
      if (!selectedVoice) {
        const preferred = list.find((v) => preferredLangs.some((p) => v.lang.includes(p)));
        setSelectedVoice(preferred ?? list[0]);
      }
    }
  }, [preferredLangs, selectedVoice, supported, synthesis]);

  useEffect(() => {
    if (!supported) return;
    loadVoices();
    const handler = () => loadVoices();
    window.speechSynthesis.onvoiceschanged = handler;
    return () => {
      if (window.speechSynthesis.onvoiceschanged === handler) {
        window.speechSynthesis.onvoiceschanged = null;
      }
    };
  }, [loadVoices, supported]);

  const cancel = useCallback(() => {
    if (!supported) return;
    synthesis!.cancel();
    utteranceRef.current = null;
    setSpeaking(false);
    setPaused(false);
  }, [supported, synthesis]);

  const speak = useCallback(
    (text: string) => {
      if (!supported) return;
      if (!text || text.trim().length === 0) return;
      cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.voice = selectedVoice;
      utterance.rate = rate;
      utterance.pitch = pitch;
      utterance.onstart = () => {
        setSpeaking(true);
        setPaused(false);
      };
      utterance.onend = () => {
        setSpeaking(false);
        setPaused(false);
      };
      utterance.onerror = () => {
        setSpeaking(false);
        setPaused(false);
      };
      utteranceRef.current = utterance;
      synthesis!.speak(utterance);
    },
    [supported, cancel, selectedVoice, rate, pitch, synthesis],
  );

  const pause = useCallback(() => {
    if (!supported) return;
    if (synthesis!.speaking && !synthesis!.paused) {
      synthesis!.pause();
      setPaused(true);
    }
  }, [supported, synthesis]);

  const resume = useCallback(() => {
    if (!supported) return;
    if (synthesis!.speaking && synthesis!.paused) {
      synthesis!.resume();
      setPaused(false);
    }
  }, [supported, synthesis]);

  return useMemo(
    () => ({
      supported,
      speaking,
      paused,
      voices,
      selectedVoice,
      rate,
      pitch,
      setVoice: setSelectedVoice,
      setRate,
      setPitch,
      speak,
      pause,
      resume,
      cancel,
    }),
    [supported, speaking, paused, voices, selectedVoice, rate, pitch, speak, pause, resume, cancel],
  );
}

export default useSpeechSynthesis;

