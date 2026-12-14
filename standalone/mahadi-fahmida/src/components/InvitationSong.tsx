"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { Play, Pause } from "lucide-react";
import styles from "./InvitationSong.module.css";

export type InvitationSongHandle = { play: () => Promise<void>; reset: () => void };

export const InvitationSong = forwardRef<InvitationSongHandle, { visible: boolean; src?: string }>(function InvitationSong({ visible, src = "/music/thousand-years.mp3" }, ref) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    const player = audio.current;
    return () => { player?.pause(); };
  }, []);

  async function play() {
    const player = audio.current;
    if (!player) return;
    setError(false);
    setStarting(true);
    try { await player.play(); }
    catch { setError(true); }
    finally { setStarting(false); }
  }

  // Called synchronously by the opening tap, preserving mobile user activation.
  useImperativeHandle(ref, () => ({ play, reset() {
    audio.current?.pause();
    if (audio.current) audio.current.currentTime = 0;
  } }));

  function toggle() {
    if (audio.current && !audio.current.paused) audio.current.pause();
    else void play();
  }

  return <>
    <audio ref={audio} src={src} loop preload="metadata"
      onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)}
      onError={() => { setPlaying(false); setStarting(false); setError(true); }} />
    {visible && <aside className={styles.song} aria-label="Invitation music">
    {error && <p className={styles.error} role="status">Music couldn’t play. Tap to try again.</p>}
    <button type="button" onClick={toggle} disabled={starting} aria-label={playing ? "Pause music" : "Play music"}>
      {playing ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" />}
      {starting ? "Starting music…" : playing ? "Pause music" : "Play music"}
    </button>
    </aside>}
  </>;
});
