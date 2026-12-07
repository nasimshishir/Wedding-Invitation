"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from "framer-motion";
import { Smartphone } from "lucide-react";
import { createTiltMapper, requestOrientationAccess } from "@/lib/photo-tilt";
import styles from "./PhotoMotion.module.css";

type Status = "idle" | "requesting" | "waiting" | "active" | "denied" | "unavailable" | "off";
interface PhotoMotionState {
  x: MotionValue<number>; y: MotionValue<number>;
  status: Status; phone: boolean; still: boolean;
  enable: () => void; disable: () => void; centre: () => void;
  pointer: (x: number, y: number) => void; leave: () => void;
}
const Context = createContext<PhotoMotionState | null>(null);
export function usePhotoMotion() {
  const context = useContext(Context);
  if (!context) throw new Error("Photo motion requires its scene provider");
  return context;
}

export function PhotoMotionProvider({ children }: { children: ReactNode }) {
  const rawX = useMotionValue(0), rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 75, damping: 23, mass: 0.6 });
  const y = useSpring(rawY, { stiffness: 75, damping: 23, mass: 0.6 });
  const reduced = useReducedMotion();
  const [phone, setPhone] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [enabled, setEnabled] = useState(false);
  const mapper = useRef(createTiltMapper());
  const generation = useRef(0);
  useEffect(() => {
    const media = matchMedia("(pointer: coarse)");
    const update = () => setPhone(media.matches || navigator.maxTouchPoints > 0);
    update(); media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  function centre() { mapper.current.reset(); rawX.set(0); rawY.set(0); }
  function disable() { generation.current++; setEnabled(false); setStatus("off"); centre(); }
  async function enable() {
    if (reduced) return;
    const request = ++generation.current;
    setStatus("requesting");
    const access = await requestOrientationAccess(window as unknown as Parameters<typeof requestOrientationAccess>[0]);
    if (request !== generation.current) return;
    if (access !== "granted") { setStatus(access); return; }
    centre(); setStatus("waiting"); setEnabled(true);
  }
  useEffect(() => {
    if (!enabled || reduced) { rawX.set(0); rawY.set(0); return; }
    let received = false;
    let timeout: ReturnType<typeof setTimeout>;
    const onOrientation = (event: DeviceOrientationEvent) => {
      if (document.hidden) return;
      const angle = window.screen.orientation?.angle ?? (window as unknown as { orientation?: number }).orientation ?? 0;
      const reading = mapper.current.read(event, angle);
      if (!reading) return;
      if (!received) { received = true; clearTimeout(timeout); setStatus("active"); }
      rawX.set(reading.x); rawY.set(reading.y);
    };
    const onVisibility = () => centre();
    timeout = setTimeout(() => { if (!received) { setStatus("unavailable"); setEnabled(false); } }, 6000);
    window.addEventListener("deviceorientation", onOrientation);
    document.addEventListener("visibilitychange", onVisibility);
    return () => { clearTimeout(timeout); window.removeEventListener("deviceorientation", onOrientation); document.removeEventListener("visibilitychange", onVisibility); };
  }, [enabled, reduced, rawX, rawY]);
  useEffect(() => { if (reduced) { generation.current++; setEnabled(false); setStatus("off"); } }, [reduced]);
  useEffect(() => () => { generation.current++; }, []);
  return <Context.Provider value={{ x, y, status, phone, still: Boolean(reduced), enable, disable, centre,
    pointer: (px, py) => { if (!enabled && !reduced) { rawX.set(px); rawY.set(py); } },
    leave: () => { if (!enabled) { rawX.set(0); rawY.set(0); } },
  }}>{children}</Context.Provider>;
}

/** All planes share a single sensor listener; different depths create the scene. */
export function usePhotoPlane(depth = 12, reverse = false) {
  const scene = usePhotoMotion();
  const direction = reverse ? -1 : 1;
  const x = useTransform(scene.x, value => scene.still ? 0 : value * depth * direction);
  const y = useTransform(scene.y, value => scene.still ? 0 : value * depth * direction);
  const rotateX = useTransform(scene.y, value => scene.still ? 0 : -value * 3 * direction);
  const rotateY = useTransform(scene.x, value => scene.still ? 0 : value * 4 * direction);
  return { x, y, rotateX, rotateY };
}

export function PhotoMotionInvitation() {
  const scene = usePhotoMotion();
  if (scene.still) return null;
  const active = scene.status === "active" || scene.status === "waiting";
  const message = scene.status === "active" ? "Gently tilt your phone — the photographs move with you."
    : scene.status === "waiting" ? "Hold your phone comfortably, then tilt it gently."
    : scene.status === "denied" ? "Motion permission was not allowed. You can still explore by scrolling."
    : scene.status === "unavailable" ? "Phone tilt is unavailable here. Scroll to enjoy the photo scenes."
    : "Tilt your phone to explore the photographs in depth.";
  return <aside className={styles.invitation} aria-label="Interactive photo scenes">
    <p className={styles.title}>A little closer to the moment</p>
    <p className={styles.description} role="status">{scene.phone ? message : "Move your pointer or scroll to explore the photo scenes."}</p>
    {scene.phone && <div className={styles.actions}>
      <button type="button" onClick={active ? scene.disable : scene.enable} disabled={scene.status === "requesting"}><Smartphone size={16} />{active ? "Disable phone motion" : scene.status === "requesting" ? "Enabling motion…" : "Enable 3D motion"}</button>
      {scene.status === "active" && <button type="button" onClick={scene.centre}>Center view</button>}
    </div>}
  </aside>;
}
