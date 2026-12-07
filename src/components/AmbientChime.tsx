"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Play, Square } from "lucide-react";
import styles from "./MusicControl.module.css";

/**
 * Generates a gentle, warm acoustic harp/chime progression using the Web Audio API.
 * Requires zero external MP3 assets and starts only on explicit user interaction.
 */
export function useAmbientChime() {
  const ctxRef = useRef<AudioContext | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const notesRef = useRef(new Set<OscillatorNode>());
  const generationRef = useRef(0);

  const playNote = useCallback((freq: number, delaySec: number, durationSec: number) => {
    const ctx = ctxRef.current;
    if (!ctx || ctx.state !== "running") return;

    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, now);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1400, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.032, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    notesRef.current.add(osc);
    osc.onended = () => { notesRef.current.delete(osc); osc.disconnect(); filter.disconnect(); gain.disconnect(); };
    osc.start(now);
    osc.stop(now + durationSec + 0.05);
  }, []);

  const playChordLoop = useCallback(() => {
    // Warm Dmaj9 / Bm7 / Gmaj7 / A6 ambient harp notes
    const progression = [
      [293.66, 369.99, 440.0, 554.37, 659.25],
      [246.94, 369.99, 440.0, 587.33],
      [196.0, 293.66, 369.99, 493.88],
      [220.0, 329.63, 440.0, 554.37],
    ];
    let step = 0;

    const triggerBar = () => {
      const chord = progression[step % progression.length];
      chord.forEach((freq, idx) => {
        playNote(freq, idx * 0.28, 2.6);
      });
      step += 1;
    };

    triggerBar();
    intervalRef.current = setInterval(triggerBar, 4200);
  }, [playNote]);

  const stop = useCallback(() => {
    generationRef.current += 1;
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    // Cancel both audible notes and notes already scheduled for later in the bar.
    for (const note of notesRef.current) {
      try { note.stop(); note.disconnect(); } catch { /* Already ended. */ }
    }
    notesRef.current.clear();
    setIsPlaying(false);
  }, []);

  const start = useCallback(async () => {
    if (typeof window === "undefined") return;
    stop();
    const generation = generationRef.current;
    try {
      if (!ctxRef.current || ctxRef.current.state === "closed") {
        const AudioCtx = window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        ctxRef.current = new AudioCtx();
      }
      const ctx = ctxRef.current;
      if (ctx.state !== "running") await ctx.resume();
      if (generation !== generationRef.current || ctx.state !== "running") return;
      playChordLoop();
      setIsPlaying(true);
    } catch {
      if (generation === generationRef.current) stop();
    }
  }, [playChordLoop, stop]);

  const toggle = useCallback(() => {
    if (isPlaying) {
      stop();
    } else {
      start();
    }
  }, [isPlaying, start, stop]);

  useEffect(() => () => {
    generationRef.current += 1;
    if (intervalRef.current) clearInterval(intervalRef.current);
    for (const note of notesRef.current) {
      try { note.stop(); note.disconnect(); } catch { /* Already ended. */ }
    }
    notesRef.current.clear();
    if (ctxRef.current) void ctxRef.current.close().catch(() => {});
  }, []);

  return { isPlaying, start, stop, toggle };
}

export function MusicControl({ isPlaying, onToggle, tone = "burgundy", floating = true }: {
  isPlaying: boolean;
  onToggle: () => void;
  tone?: "burgundy" | "gold" | "ivory";
  floating?: boolean;
}) {
  return <button type="button" onClick={onToggle}
    className={`${styles.button} ${floating ? styles.floating : ""} ${tone === "gold" ? styles.gold : tone === "ivory" ? styles.ivory : ""}`}
    aria-label={isPlaying ? "Stop music" : "Play music"}>
    {isPlaying ? <Square size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" />}
    <span>{isPlaying ? "Stop music" : "Play music"}</span>
  </button>;
}

export function SoundTogglePill(props: { isPlaying: boolean; onToggle: () => void }) {
  return <MusicControl {...props} tone="ivory" />;
}
