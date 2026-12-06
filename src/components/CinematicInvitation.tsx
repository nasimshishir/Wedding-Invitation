"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CalendarPlus, ChevronDown, MapPin, Pause, Play, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { WEDDING_CONFIG as wedding } from "@/config/wedding";
import { calendarTimestamp } from "@/lib/calendar";
import { useAmbientChime } from "./AmbientChime";
import styles from "./CinematicInvitation.module.css";

const asset = (name: string) => `/sample-2/${name}`;
const couple = `${wedding.couple.groomFirstName} & ${wedding.couple.brideFirstName}`;

function Reveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  const reduced = useReducedMotion();
  return <motion.div className={className} initial={reduced ? false : { opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}>{children}</motion.div>;
}

function Flowers({ closing = false }: { closing?: boolean }) {
  return <div className={`${styles.flowers} ${closing ? styles.closingFlowers : ""}`} aria-hidden="true">
    {[1, 2, 3, 4, 5, 6, 7].map(number => <img key={number} src={asset(`flower-${number}.webp`)} alt="" className={styles[`flower${number}`]} draggable={false} />)}
  </div>;
}

function CelebrationCountdown() {
  const [remaining, setRemaining] = useState<number | null>(null);
  useEffect(() => {
    const update = () => setRemaining(Math.max(0, new Date(wedding.event.startIso).getTime() - Date.now()));
    update(); const timer = setInterval(update, 1000); return () => clearInterval(timer);
  }, []);
  const values = remaining === null ? [null, null, null, null] : [Math.floor(remaining / 86400000), Math.floor(remaining / 3600000) % 24, Math.floor(remaining / 60000) % 60, Math.floor(remaining / 1000) % 60];
  return <div className={styles.countdown} role="timer" aria-label="Time until the wedding">
    {values.map((value, index) => <div key={index}><span>{value === null ? "––" : String(value).padStart(2, "0")}</span><small>{["Days", "Hours", "Minutes", "Seconds"][index]}</small></div>)}
  </div>;
}

export function CinematicInvitation() {
  const [stage, setStage] = useState<"sealed" | "opening" | "open">("sealed");
  const [playing, setPlaying] = useState(false);
  const reduced = useReducedMotion();
  const video = useRef<HTMLVideoElement>(null);
  const heroHeading = useRef<HTMLHeadingElement>(null);
  const audio = useAmbientChime();
  const opened = stage === "open";

  useEffect(() => {
    if (opened) return;
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = before; };
  }, [opened]);

  useEffect(() => {
    if (stage !== "opening") return;
    const timer = setTimeout(() => setStage("open"), reduced ? 100 : 1550);
    return () => clearTimeout(timer);
  }, [stage, reduced]);

  useEffect(() => {
    if (opened) heroHeading.current?.focus({ preventScroll: true });
  }, [opened]);

  function openInvitation() {
    if (stage !== "sealed") return;
    audio.start();
    if (!reduced) void video.current?.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    setStage("opening");
  }

  function toggleFilm() {
    if (!video.current) return;
    if (video.current.paused) void video.current.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    else { video.current.pause(); setPlaying(false); }
  }

  function replay() {
    audio.stop(); video.current?.pause(); setPlaying(false);
    if (video.current) video.current.currentTime = 0;
    window.scrollTo({ top: 0, behavior: "instant" }); setStage("sealed");
  }

  const calendar = `https://calendar.google.com/calendar/render?${new URLSearchParams({ action: "TEMPLATE", text: `${couple} — ${wedding.event.title}`, dates: `${calendarTimestamp(wedding.event.startIso)}/${calendarTimestamp(wedding.event.endIso)}`, location: `${wedding.event.venueName}, ${wedding.event.venueAddressLine1}`, details: "With love, we invite you to celebrate our Nikah and wedding reception." })}`;
  const date = new Date(wedding.event.startIso).toLocaleDateString("en-GB", { timeZone: "Asia/Dhaka", day: "2-digit", month: "2-digit", year: "2-digit" }).replaceAll("/", ".");

  return <div className={`${styles.page} ${!playing ? styles.paused : ""}`}>
    <div className={styles.invitation}>
      <AnimatePresence>
        {!opened && <motion.div className={styles.envelope} role="dialog" aria-modal="true" aria-label="Open your wedding invitation" exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
          <div className={styles.paperBacking} />
          <motion.img className={styles.leftFlap} src={asset("left-flap.webp")} alt="" animate={stage === "opening" ? { x: "-105%", opacity: 0 } : { x: 0, opacity: 1 }} transition={{ duration: reduced ? 0 : 1.2, delay: 0.3 }} />
          <motion.img className={styles.rightFlap} src={asset("right-flap.webp")} alt="" animate={stage === "opening" ? { x: "105%", opacity: 0 } : { x: 0, opacity: 1 }} transition={{ duration: reduced ? 0 : 1.2, delay: 0.3 }} />
          <motion.img className={styles.bottomFlap} src={asset("bottom-flap.webp")} alt="" animate={stage === "opening" ? { y: "105%", opacity: 0 } : { y: 0, opacity: 1 }} transition={{ duration: reduced ? 0 : 1.2, delay: 0.25 }} />
          <motion.img className={styles.topFlap} src={asset("envelope-top.webp")} alt="" animate={stage === "opening" ? { rotateX: 180, opacity: 0 } : { rotateX: 0, opacity: 1 }} transition={{ duration: reduced ? 0 : 1.1, ease: "easeInOut" }} />
          <motion.button autoFocus type="button" aria-label="Open invitation" disabled={stage === "opening"} onClick={openInvitation} className={styles.sealButton} animate={{ opacity: stage === "opening" ? 0 : 1, scale: stage === "opening" ? 1.12 : 1 }} transition={{ duration: 0.35 }}>
            <img src={asset("wax-seal.webp")} alt="Gold floral wax seal" />
            <span>Click to Open</span>
          </motion.button>
        </motion.div>}
      </AnimatePresence>

      <main inert={!opened} aria-hidden={!opened}>
        <section className={styles.hero} aria-label="Wedding invitation">
          <video ref={video} className={styles.heroVideo} src={asset("courtyard.mp4")} muted loop playsInline preload="auto" aria-hidden="true" />
          <div className={styles.heroCopy}>
            <img className={styles.bismillah} src={asset("bismillah.svg")} alt="Bismillahir Rahmanir Rahim" />
            <motion.div initial={false} animate={{ opacity: opened ? 1 : 0, y: opened ? 0 : 18 }} transition={{ duration: 1.4 }}>
              <p className={styles.scriptTitle}>Wedding Day</p>
              <p className={styles.date}>{date}</p>
            </motion.div>
            <motion.h1 tabIndex={-1} ref={heroHeading} className={styles.names} initial={false} animate={{ opacity: opened ? 1 : 0, y: opened ? 0 : 25 }} transition={{ duration: 1.5, delay: 0.35 }}>
              <span>{wedding.couple.groomFirstName}</span><em>&amp;</em><span>{wedding.couple.brideFirstName}</span>
            </motion.h1>
          </div>
          <Flowers />
          <a className={styles.scrollCue} href="#our-invitation" aria-label="Read the invitation"><ChevronDown /><ChevronDown /></a>
        </section>

        <section id="our-invitation" className={styles.letter}>
          <Reveal><h2>Dear Friends and Family,</h2>
            <p>With grateful hearts and the blessings of our families, we invite you to celebrate the beginning of our forever.</p>
            <p>Every journey you make, every moment you share, and every dua you offer will mean more to us than words can express. We couldn&apos;t imagine beginning this beautiful chapter without you.</p>
            <p className={styles.signature}>With all our love,<br /><span>{couple}</span></p>
          </Reveal>
        </section>

        <section className={styles.paperSection} aria-label="Wedding countdown">
          <Reveal><h2>The Celebration Begins In</h2><CelebrationCountdown /></Reveal>
        </section>

        <section className={styles.schedule}>
          <Reveal><h2>Schedule of Wedding</h2></Reveal>
          <ol className={styles.timeline}>{wedding.timeline.map((item, index) => <motion.li key={item.id} initial={reduced ? false : { opacity: 0, y: 22 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.6 }} transition={{ duration: 0.7, delay: index * 0.08 }}>
            <time>{item.time}</time><div className={styles.timelineMark}>{index === 1 ? <img src={asset("flower-5.webp")} alt="" /> : <span />}</div><div><h3>{item.title}</h3><p>{item.subtitle}</p></div>
          </motion.li>)}</ol>
        </section>

        <section className={`${styles.paperSection} ${styles.venue}`}>
          <Reveal><h2>Location</h2><p className={styles.venueName}>{wedding.event.venueName}</p><p>{wedding.event.venueAddressLine1}</p><p className={styles.venueDate}>{wedding.event.dayLabel} · {wedding.event.dateDisplay}</p>
            <a className={styles.button} href={wedding.event.googleMapsUrl} target="_blank" rel="noreferrer"><MapPin size={15} /> Google Map</a>
          </Reveal>
        </section>

        <section className={styles.families}>
          <Reveal><p className={styles.eyebrow}>Together with their families</p><h2>Two hearts. One beautiful beginning.</h2>
            <div className={styles.family}><p>The groom</p><h3>{wedding.couple.groomFullName}</h3><span>Beloved son of</span><p>{wedding.sides.groom.parentsLine}</p></div>
            <div className={styles.family}><p>The bride</p><h3>{wedding.couple.brideFullName}</h3><span>Beloved daughter of</span><p>{wedding.sides.bride.parentsLine}</p></div>
          </Reveal>
          <Flowers closing />
        </section>

        <section className={styles.closing}>
          <Reveal><p className={styles.eyebrow}>A day for love, a lifetime of barakah</p><h2>Hope to see you there!</h2><p className={styles.closingNames}>{couple}</p><p>Your presence and heartfelt duas<br />will make our day complete.</p>
            <a className={`${styles.button} ${styles.lightButton}`} href={calendar} target="_blank" rel="noreferrer"><CalendarPlus size={15} /> Save the date</a>
          </Reveal>
          <button type="button" className={styles.replay} onClick={replay}><RotateCcw size={13} /> Open the envelope again</button>
        </section>
      </main>

      {opened && <div className={styles.controls}>
        <button type="button" onClick={audio.toggle} aria-label={audio.isPlaying ? "Mute music" : "Play music"} aria-pressed={audio.isPlaying}>{audio.isPlaying ? <Volume2 size={19} /> : <VolumeX size={19} />}</button>
        <button type="button" onClick={toggleFilm} aria-label={playing ? "Pause animation" : "Play animation"} aria-pressed={playing}>{playing ? <Pause size={17} /> : <Play size={17} />}</button>
      </div>}
    </div>
  </div>;
}
