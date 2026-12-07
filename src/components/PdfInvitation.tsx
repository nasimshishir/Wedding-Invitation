"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, ArrowLeft, ArrowRight, CalendarDays, MapPin, Phone, RotateCcw, X } from "lucide-react";
import { PhotoMotionProvider, PhotoMotionInvitation, usePhotoMotion, usePhotoPlane } from "./PhotoMotion";
import styles from "./PdfInvitation.module.css";

const asset = (name: string) => `/sample-5/${name}.webp`;
const programme = [
  ["1:30 PM", "Guests Arrival"], ["2:00 PM", "Lunch"],
  ["3:00 PM", "Greetings & Photography session"],
  ["4:00 PM", "Cake Cutting"], ["5:00 PM", "Farewell & Best Wishes"],
];
const gallery = [
  { name: "garden", alt: "The couple together beneath garden trees" },
  { name: "together", alt: "Mahadi and Fahmida beneath a softly lit veil" },
  { name: "embrace", alt: "The couple sharing a quiet moment outdoors" },
];
const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("Cumilla Stadium Convention Center, Beside Eidgah & Stadium Swimming Pool Complex, Cumilla 3500")}`;

function Reveal({ children, className = "", still = false }: { children: ReactNode; className?: string; still?: boolean }) {
  return <motion.div className={className} animate={still ? { opacity: 1, y: 0, filter: "blur(0px)" } : undefined} initial={still ? false : { opacity: 0, y: 28, filter: "blur(3px)" }} whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }} viewport={{ once: true, amount: 0.16 }} transition={{ duration: still ? 0 : 1, ease: [0.22, 1, 0.36, 1] }}>{children}</motion.div>;
}

function Photo({ name, alt, className = "", still }: { name: string; alt: string; className?: string; still: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const plane = usePhotoPlane(name === "garden" ? 12 : name === "hands" ? 7 : 9);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const scrollY = useTransform(scrollYProgress, [0, 1], [-5, 5]);
  const y = useTransform([scrollY, plane.y], values => `${(Number(values[0]) + Number(values[1])) / 4}%`);
  const x = useTransform(plane.x, value => `${value / 3}%`);
  return <motion.div ref={ref} className={`${styles.photo} ${styles.interactivePhoto} ${className}`} style={{ rotateX: plane.rotateX, rotateY: plane.rotateY, transformPerspective: 900 }}>
    <motion.img src={asset(name)} alt={alt} style={{ x: still ? 0 : x, y: still ? 0 : y, scale: still ? 1 : 1.13 }} loading="lazy" />
  </motion.div>;
}

function SceneBackground() {
  const plane = usePhotoPlane(18, true);
  return <motion.img className={styles.sceneBackground} src={asset("flowers")} alt="" style={{ x: plane.x, y: plane.y, scale: 1.13 }} />;
}

function DepthPortrait({ still }: { still: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const plane = usePhotoPlane(12);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const scrollTilt = useTransform(scrollYProgress, [0, 0.5, 1], [6, 0, -6]);
  const rotateX = useTransform([plane.rotateX, scrollTilt], ([pointer, scroll]) => Number(pointer) + Number(scroll));
  const photoY = useTransform(scrollYProgress, [0, 1], ["-2%", "2%"]);
  return <section ref={ref} className={styles.depthScene} aria-label="A moment in three dimensions">
    <motion.div className={styles.depthCard} style={{ rotateX: still ? 0 : rotateX, rotateY: plane.rotateY }}>
      <img className={styles.depthBacking} src={asset("celebration")} alt="" aria-hidden="true" loading="lazy" />
      <div className={styles.depthPhoto}>
        <motion.img src={asset("celebration")} alt="Mahadi holding Fahmida’s hand as she turns in her bridal attire" loading="lazy" style={{ x: plane.x, y: still ? 0 : photoY, scale: still ? 1 : 1.08 }} />
      </div>
    </motion.div>
  </section>;
}

function downloadCalendar() {
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Mahadi and Fahmida//Wedding Reception//EN", "BEGIN:VEVENT", "UID:mahadi-fahmida-20261226@wedding-invitation", `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z/, "Z")}`, "DTSTART:20261226T073000Z", "DTEND:20261226T110000Z", "SUMMARY:Mahadi & Fahmida - Wedding Reception", "LOCATION:Cumilla Stadium Convention Center\\, Cumilla 3500", "DESCRIPTION:Guests arrival at 1:30 PM. Lunch at 2 PM. Farewell at 5 PM. Bangladesh time.", "END:VEVENT", "END:VCALENDAR", ""];
  const url = URL.createObjectURL(new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" }));
  const a = document.createElement("a"); a.href = url; a.download = "mahadi-fahmida-reception.ics"; a.click(); URL.revokeObjectURL(url);
}

export function PdfInvitation() {
  return <PhotoMotionProvider><PdfInvitationScenes /></PhotoMotionProvider>;
}

function PdfInvitationScenes() {
  const [stage, setStage] = useState<"closed" | "opening" | "open">("closed");
  const [selected, setSelected] = useState<number | null>(null);
  const reduced = useReducedMotion();
  const still = Boolean(reduced);
  const scene = usePhotoMotion();
  const flowers = usePhotoPlane(15, true);
  const lightboxPlane = usePhotoPlane(10);
  const title = useRef<HTMLHeadingElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const lastPhoto = useRef<HTMLButtonElement | null>(null);
  const { scrollYProgress } = useScroll();
  const isOpen = stage === "open";
  useEffect(() => {
    if (isOpen && selected === null) return;
    const old = document.body.style.overflow; document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = old; };
  }, [isOpen, selected]);
  useEffect(() => {
    if (stage !== "opening") return;
    const timer = setTimeout(() => setStage("open"), still ? 80 : 1600);
    return () => clearTimeout(timer);
  }, [stage, still]);
  useEffect(() => { if (isOpen) title.current?.focus({ preventScroll: true }); }, [isOpen]);
  useEffect(() => {
    if (selected === null) return;
    close.current?.focus();
    const handler = (event: KeyboardEvent) => {
      if (event.key === "Escape") { setSelected(null); lastPhoto.current?.focus(); }
      if (event.key === "ArrowRight") setSelected(i => i === null ? null : (i + 1) % gallery.length);
      if (event.key === "ArrowLeft") setSelected(i => i === null ? null : (i + gallery.length - 1) % gallery.length);
      if (event.key === "Tab") {
        const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>(`[data-gallery-dialog] button`));
        const first = buttons[0], last = buttons[buttons.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }
    };
    window.addEventListener("keydown", handler); return () => window.removeEventListener("keydown", handler);
  }, [selected !== null]);
  function replay() { window.scrollTo({ top: 0, behavior: "instant" }); setStage("closed"); }
  function closeGallery() { setSelected(null); lastPhoto.current?.focus(); }

  return <div className={`${styles.page} ${still ? styles.still : ""}`}
    onPointerMove={event => {
      if (event.pointerType === "mouse") scene.pointer((event.clientX / window.innerWidth - 0.5) * 2, (event.clientY / window.innerHeight - 0.5) * 2);
    }} onPointerLeave={scene.leave}>
    <AnimatePresence>{!isOpen && <motion.div className={styles.cover} role="dialog" aria-modal="true" aria-label="Mahadi and Fahmida’s invitation" exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
      {[0, 1].map(i => <motion.div key={i} className={`${styles.door} ${i ? styles.doorRight : styles.doorLeft}`} initial={false} animate={stage === "opening" ? { x: i ? "102%" : "-102%" } : { x: 0 }} transition={{ duration: still ? 0 : 1.6, ease: [0.76, 0, 0.24, 1] }}><motion.img src={asset("flowers")} alt="" style={{ x: flowers.x, y: flowers.y, scale: still ? 1 : 1.12 }} /></motion.div>)}
      <motion.div className={styles.coverCopy} animate={{ opacity: stage === "opening" ? 0 : 1, y: stage === "opening" ? -15 : 0 }} transition={{ duration: 0.35 }}>
        <p className={styles.eyebrow}>A wedding invitation</p><p className={styles.coverNames}>Mahadi <span>&amp;</span> Fahmida</p><p className={styles.coverDate}>26 December 2026</p>
        <button disabled={stage === "opening"} onClick={() => setStage("opening")} className={styles.openButton}>Open invitation <ArrowRight size={16} /></button>
      </motion.div>
    </motion.div>}</AnimatePresence>

    <div inert={selected !== null || !isOpen} aria-hidden={selected !== null || !isOpen}>
      <motion.div className={styles.progress} style={{ scaleX: scrollYProgress }} />
      <main>
        <header className={styles.hero}>
          <motion.img className={styles.heroFlowers} style={{ x: flowers.x, y: flowers.y }} src={asset("flowers")} alt="Soft ivory flowers in warm sepia light" initial={false} animate={{ scale: isOpen && !still ? 1.12 : 1 }} transition={{ duration: still ? 0 : 12, ease: "easeOut" }} />
          <div className={styles.heroCopy}>
            <motion.h1 ref={title} tabIndex={-1} initial={false} animate={{ opacity: isOpen ? 1 : 0, y: isOpen ? 0 : 25 }} transition={{ duration: still ? 0 : 1.2, delay: still ? 0 : 0.1 }}>Mahadi &amp; Fahmida</motion.h1>
            <motion.p initial={false} animate={{ opacity: isOpen ? 1 : 0 }} transition={{ duration: still ? 0 : 1.2, delay: still ? 0 : 0.5 }}>Are getting married</motion.p>
          </div>
          <p className={styles.heroDate}>December 26, 2026</p>
          <a className={styles.scrollCue} href="#invitation" aria-label="Read the invitation"><ArrowDown size={18} /></a>
        </header>

        <PhotoMotionInvitation />

        <section id="invitation" className={styles.invitation}>
          <Reveal still={still}><p className={styles.arabic} lang="ar" dir="rtl">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p><p className={styles.translation}>“In the name of Allah, the Most Gracious, the Most Merciful.”</p></Reveal>
          <Reveal still={still}><p className={styles.inviteText}>We cordially invite you to grace the joyous occasion of the wedding reception of</p></Reveal>
          <Reveal still={still} className={styles.family}><h2>Mahadi Hasan Chowdhury</h2><p>Eldest son of</p><p>Md. Mustofa Zaman Chowdhury &amp; Fatema Mazumder</p></Reveal>
          <Reveal still={still} className={styles.and}>&amp;</Reveal>
          <Reveal still={still} className={styles.family}><h2>Fahmida Islam</h2><p>Youngest daughter of</p><p>Iftikhar Islam &amp; Noorjahan Begum</p></Reveal>
        </section>

        <DepthPortrait still={still} />

        <section id="venue" className={styles.venue}>
          <Reveal still={still}><h2>Reception Venue</h2><p className={styles.venueName}>Cumilla Stadium Convention Center</p><p className={styles.address}>Beside Eidgah &amp; Stadium Swimming<br className={styles.desktopBreak} /> Pool Complex, Cumilla-3500</p><a href={maps} target="_blank" rel="noreferrer" className={styles.textLink}><MapPin size={16} /> View location</a></Reveal>
          <Reveal still={still} className={styles.date}><h2>Date</h2><p className={styles.numericDate}>26.12.2026</p><p>26<sup>th</sup> December,<br />2026 | Saturday</p><button className={styles.textLink} onClick={downloadCalendar}><CalendarDays size={16} /> Add to calendar</button></Reveal>
        </section>

        <section className={styles.portraitScene} aria-label="A moment together"><SceneBackground /><Reveal still={still} className={styles.portraitFrame}><Photo name="portrait" alt="Mahadi and Fahmida looking at one another beside a balustrade" still={still} /></Reveal></section>

        <section id="programme" className={styles.details}>
          <Reveal still={still} className={styles.programme}><h2>Program</h2><ol>{programme.map(([time, event], i) => <motion.li key={time} animate={still ? { opacity: 1, x: 0 } : undefined} initial={still ? false : { opacity: 0, x: -18 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, amount: 0.7 }} transition={{ duration: still ? 0 : 0.65, delay: still ? 0 : i * 0.05 }}><time>{time}</time><span>{event}</span></motion.li>)}</ol></Reveal>
          <div className={styles.guestDetails}><Reveal still={still}><h2>Dress Code</h2><p>Gentlemen: Formal Attire</p><p>Ladies: Traditional Attire</p></Reveal><Reveal still={still}><h2>Parking Information</h2><p>Parking facilities available<br />for Guests</p></Reveal></div>
        </section>

        <section className={styles.galleryScene} aria-label="Photo gallery"><SceneBackground /><div className={styles.gallery}>{gallery.map((photo, i) => <Reveal still={still} key={photo.name}><button aria-label={`View photo ${i + 1}: ${photo.alt}`} onClick={event => { lastPhoto.current = event.currentTarget; setSelected(i); }}><Photo name={photo.name} alt={photo.alt} still={still} /><span>View photograph <ArrowRight size={13} /></span></button></Reveal>)}</div></section>

        <footer className={styles.footer}><Reveal still={still} className={styles.hands}><Photo name="hands" alt="A close-up of the couple’s hands with bridal bangles and henna" still={still} /></Reveal><div className={styles.footerCopy}><Reveal still={still}><p>Your presence is<br />truly the best gift<br />we could ask for.</p></Reveal><Reveal still={still}><a href="tel:01404094040" className={styles.contact}><Phone size={18} /><span>Contact: 01404094040</span></a></Reveal></div></footer>
        <nav aria-label="Invitation controls" className={styles.controls}><a href="#programme">Program</a><button onClick={replay}><RotateCcw size={15} /> Open again</button></nav>
      </main>
    </div>

    <AnimatePresence>{selected !== null && <motion.div data-gallery-dialog role="dialog" aria-modal="true" aria-label="Wedding photographs" className={styles.lightbox} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: still ? 0 : 0.25 }}>
      <button ref={close} className={styles.close} onClick={closeGallery} aria-label="Close photograph"><X /></button>
      <button className={styles.previous} onClick={() => setSelected(i => i === null ? null : (i + gallery.length - 1) % gallery.length)} aria-label="Previous photograph"><ArrowLeft /></button>
      <AnimatePresence mode="wait"><motion.img key={selected} style={{ ...lightboxPlane, transformPerspective: 1000 }} src={asset(gallery[selected].name)} alt={gallery[selected].alt} initial={{ opacity: 0, scale: still ? 1 : 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: still ? 0 : 0.3 }} /></AnimatePresence>
      <button className={styles.next} onClick={() => setSelected(i => i === null ? null : (i + 1) % gallery.length)} aria-label="Next photograph"><ArrowRight /></button><p aria-live="polite">{selected + 1} / {gallery.length}</p>
    </motion.div>}</AnimatePresence>
  </div>;
}
