"use client";

import { useEffect, useRef, useState } from "react";
import { useScroll, useTransform } from "framer-motion";
import { createDepthRenderer } from "@/lib/depth-renderer";
import { usePhotoMotion } from "./PhotoMotion";
import styles from "./DepthMappedPhoto.module.css";

export function DepthMappedPhoto() {
  const ref = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = usePhotoMotion();
  const [ready, setReady] = useState(false);
  const [version, setVersion] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const scroll = useTransform(scrollYProgress, [0, 0.5, 1], [-0.12, 0, 0.12]);
  useEffect(() => {
    const element = ref.current, surface = canvas.current;
    setReady(false);
    if (!element || !surface || scene.still) return;
    let cancelled = false, visible = true, frame = 0, lastDraw = 0;
    let renderer: ReturnType<typeof createDepthRenderer> | undefined;
    let width = 0, height = 0;
    const images: HTMLImageElement[] = [];
    const load = (src: string) => new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image(); images.push(image); image.onload = () => resolve(image); image.onerror = () => reject(new Error("Depth photo unavailable")); image.src = src;
    });
    function draw(time: number) {
      frame = 0;
      if (cancelled || !visible || document.hidden || !renderer) return;
      if (time - lastDraw < 30) { frame = requestAnimationFrame(draw); return; }
      lastDraw = time;
      renderer.render({ x: scene.x.get(), y: scene.y.get() + scroll.get(), width, height });
      surface!.dataset.viewX = scene.x.get().toFixed(3);
      surface!.dataset.viewY = (scene.y.get() + scroll.get()).toFixed(3);
    }
    function schedule() { if (!frame && renderer && visible && !document.hidden) frame = requestAnimationFrame(draw); }
    const size = () => {
      const box = element.getBoundingClientRect();
      const density = Math.min(window.devicePixelRatio || 1, 1.5, 1280 / Math.max(1, box.width));
      width = Math.max(1, Math.round(box.width * density)); height = Math.max(1, Math.round(box.height * density)); schedule();
    };
    const resize = new ResizeObserver(size); resize.observe(element); size();
    const observer = new IntersectionObserver(entries => { visible = entries[0].isIntersecting; schedule(); }, { rootMargin: "100px" }); observer.observe(element);
    const onLost = (event: Event) => { event.preventDefault(); setReady(false); };
    const onRestored = () => setVersion(v => v + 1);
    surface.addEventListener("webglcontextlost", onLost); surface.addEventListener("webglcontextrestored", onRestored);
    document.addEventListener("visibilitychange", schedule);
    const unsubscribe = [scene.x.on("change", schedule), scene.y.on("change", schedule), scroll.on("change", schedule)];
    Promise.all([load("/sample-5/celebration.webp"), load("/sample-5/celebration-depth.png")]).then(([photo, depth]) => {
      if (cancelled) return;
      renderer = createDepthRenderer(surface, photo, depth); size();
      renderer.render({ x: scene.x.get(), y: scene.y.get() + scroll.get(), width, height });
      setReady(true);
    }).catch(() => { if (!cancelled) setReady(false); });
    return () => {
      cancelled = true; cancelAnimationFrame(frame); unsubscribe.forEach(fn => fn()); resize.disconnect(); observer.disconnect(); renderer?.dispose();
      images.forEach(image => { image.onload = null; image.onerror = null; });
      surface.removeEventListener("webglcontextlost", onLost); surface.removeEventListener("webglcontextrestored", onRestored); document.removeEventListener("visibilitychange", schedule);
    };
  }, [scene.x, scene.y, scene.still, scroll, version]);
  return <section ref={ref} className={styles.scene} aria-label="Depth portrait of Mahadi and Fahmida" data-spatial-renderer={ready ? "depth-map" : "photo-fallback"}>
    <img className={`${styles.poster} ${ready ? styles.hidden : ""}`} src="/sample-5/celebration.webp" alt="Mahadi holding Fahmida’s hand as she turns in her bridal attire" />
    <canvas ref={canvas} className={`${styles.canvas} ${ready ? styles.visible : ""}`} aria-hidden="true" />
  </section>;
}
