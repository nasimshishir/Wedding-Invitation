"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, ArrowUpRight, CalendarPlus, ChevronDown, MapPin, Pause, Play, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { WEDDING_CONFIG as wedding } from "@/config/wedding";
import { calendarTimestamp } from "@/lib/calendar";
import { useAmbientChime } from "./AmbientChime";
import styles from "./SageSilkInvitation.module.css";

const garden = "/sample-4/embroidered-garden.webp";
const pair = `${wedding.couple.groomFirstName} & ${wedding.couple.brideFirstName}`;

function Reveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  const reduced = useReducedMotion();
  return <motion.div className={className} initial={reduced ? false : { opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.18 }} transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}>{children}</motion.div>;
}

function WeddingClock() {
  const [remaining, setRemaining] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setRemaining(Math.max(0, new Date(wedding.event.startIso).getTime() - Date.now()));
    tick(); const timer = setInterval(tick, 1000); return () => clearInterval(timer);
  }, []);
  const numbers = remaining === null ? [null, null, null, null] : [Math.floor(remaining / 86400000), Math.floor(remaining / 3600000) % 24, Math.floor(remaining / 60000) % 60, Math.floor(remaining / 1000) % 60];
  return <div className={styles.clock} role="timer" aria-label="Time until the wedding">{numbers.map((n, i) => <div key={i}><span>{n === null ? "––" : String(n).padStart(2, "0")}</span><small>{["Days", "Hours", "Minutes", "Seconds"][i]}</small></div>)}</div>;
}

export function SageSilkInvitation() {
  const [stage, setStage] = useState<"closed" | "opening" | "open">("closed");
  const [paused, setPaused] = useState(false);
  const [expanded, setExpanded] = useState<string | null>("nikah");
  const reduced = useReducedMotion();
  const audio = useAmbientChime();
  const heading = useRef<HTMLHeadingElement>(null);
  const hero = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: hero, offset: ["start start", "end start"] });
  const imageY = useTransform(scrollYProgress, [0, 1], [0, 45]);
  const opened = stage === "open";

  useEffect(() => {
    if (opened) return;
    const before = document.body.style.overflow; document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = before; };
  }, [opened]);
  useEffect(() => {
    if (stage !== "opening") return;
    const timer = setTimeout(() => setStage("open"), reduced ? 100 : 1150);
    return () => clearTimeout(timer);
  }, [stage, reduced]);
  useEffect(() => { if (opened) heading.current?.focus({ preventScroll: true }); }, [opened]);

  function replay() {
    audio.stop(); window.scrollTo({ top: 0, behavior: "instant" }); setStage("closed");
  }
  const calendar = `https://calendar.google.com/calendar/render?${new URLSearchParams({ action: "TEMPLATE", text: `${pair} — ${wedding.event.title}`, dates: `${calendarTimestamp(wedding.event.startIso)}/${calendarTimestamp(wedding.event.endIso)}`, location: `${wedding.event.venueName}, ${wedding.event.venueAddressLine1}`, details: "Together with our families, we invite you to celebrate our Nikah and wedding reception." })}`;

  return <div className={`${styles.page} ${paused || reduced ? styles.paused : ""}`}>
    <AnimatePresence>{!opened && <motion.div className={styles.cover} role="dialog" aria-modal="true" aria-label="A letter for you" initial={false} exit={{ opacity: 0 }} transition={{ duration: 0.45 }}>
      <motion.div className={styles.letterSheet} initial={false} animate={stage === "opening" ? { y: reduced ? 0 : "-115vh", rotate: reduced ? 0 : -6, opacity: 0 } : { y: 0, rotate: 0, opacity: 1 }} transition={{ duration: reduced ? 0.1 : 1.2, ease: [0.65, 0, 0.2, 1] }}>
        <div className={styles.letterWords}><span className={styles.micro}>A letter for you</span><p className={styles.coverMonogram}>{wedding.couple.groomFirstName.charAt(0)}<i>&amp;</i>{wedding.couple.brideFirstName.charAt(0)}</p><p className={styles.coverNote}>The beginning of forever.<br />And you, a part of it.</p><button autoFocus type="button" disabled={stage === "opening"} onClick={() => setStage("opening")} className={styles.openButton}>Open our invitation <ArrowUpRight size={16} /></button><span className={styles.coverDate}>{wedding.event.dateDisplay}</span></div>
        <div className={styles.coverArt}><img src={garden} alt="" /></div>
      </motion.div>
      <p className={styles.coverCaption}>Written with love. Opened by you.</p>
    </motion.div>}</AnimatePresence>

    <main inert={!opened} aria-hidden={!opened}>
      <header className={styles.header}><a href="#beginning" className={styles.wordmark} aria-label="Back to the beginning">{wedding.couple.monogram}</a><span className={styles.headerDate}>{wedding.event.dateDisplay}</span><a href="#the-day" className={styles.headerLink}>The celebration <ArrowDown size={13} /></a></header>
      <section ref={hero} id="beginning" className={styles.hero}>
        <div className={styles.heroWords}>
          <motion.p className={styles.micro} initial={false} animate={{ opacity: opened ? 1 : 0, y: opened ? 0 : 15 }} transition={{ duration: 0.7 }}>Together, with our families</motion.p>
          <h1 ref={heading} tabIndex={-1} className={styles.names}><motion.span initial={false} animate={{ opacity: opened ? 1 : 0, y: opened ? 0 : 35 }} transition={{ duration: 1, delay: 0.15 }}>{wedding.couple.groomFirstName}</motion.span><motion.span initial={false} animate={{ opacity: opened ? 1 : 0, y: opened ? 0 : 35 }} transition={{ duration: 1, delay: 0.35 }}><i>&amp;</i> {wedding.couple.brideFirstName}</motion.span></h1>
          <motion.div initial={false} animate={{ opacity: opened ? 1 : 0 }} transition={{ duration: 1, delay: 0.65 }}><p className={styles.heroNote}>A lifetime of little moments.<br />A beautiful day to begin.</p><a className={styles.textLink} href="#the-invitation">You’re invited <ArrowDown size={15} /></a></motion.div>
          <p className={styles.heroDetails}><span>{wedding.event.dayLabel}</span><span>{wedding.event.dateDisplay}</span><span>Dhaka, Bangladesh</span></p>
        </div>
        <motion.div className={styles.artComposition} initial={false} animate={{ opacity: opened ? 1 : 0, scale: opened ? 1 : 1.04 }} transition={{ duration: 1.6, delay: 0.2 }}>
          <div className={styles.artWindow}><motion.img src={garden} alt="An original silk-thread garden with olive branches, mauve roses and a winding path through an arch" style={{ y: reduced || paused ? 0 : imageY }} className={styles.garden} /></div>
          <p className={styles.artCaption}>Love, in full bloom.</p>
        </motion.div>
      </section>

      <section id="the-invitation" className={styles.invitation}>
        <Reveal><p className={styles.micro}>In the name of Allah, the Most Merciful</p><p className={styles.arabic} lang="ar" dir="rtl">{wedding.couple.arabicGreeting}</p><h2>Some days stay<br /><i>with us forever.</i></h2><p className={styles.bodyCopy}>With grateful hearts, we invite you to our Nikah and wedding reception. An evening of love, togetherness, and the people who make our lives beautiful.</p><p className={styles.invitationSign}>It would mean the world to have you there.</p></Reveal>
      </section>

      <section className={styles.countdownBand}><Reveal className={styles.countdownInner}><div><p className={styles.micro}>Every moment brings us closer</p><h2>A little closer<br /><i>to forever.</i></h2></div><WeddingClock /></Reveal></section>

      <section id="the-day" className={styles.daySection}>
        <Reveal className={styles.sectionIntro}><p className={styles.micro}>The day, gently unfolding</p><h2>One day.<br /><i>So many memories.</i></h2><p>From the first warm welcome to the final heartfelt dua.</p></Reveal>
        <div className={styles.schedule}>{wedding.timeline.map((event, i) => <Reveal key={event.id}><article className={styles.scheduleItem}>
          <button type="button" className={styles.scheduleToggle} aria-expanded={expanded === event.id} aria-controls={`sage-${event.id}`} onClick={() => setExpanded(expanded === event.id ? null : event.id)}><span className={styles.eventIndex}>0{i + 1}</span><time>{event.time}</time><span className={styles.eventName}>{event.title}</span><ChevronDown size={17} className={expanded === event.id ? styles.chevronOpen : ""} /></button>
          <AnimatePresence initial={false}>{expanded === event.id && <motion.div id={`sage-${event.id}`} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: reduced ? 0 : 0.3 }} className={styles.eventDescription}><p>{event.description}</p></motion.div>}</AnimatePresence>
        </article></Reveal>)}</div>
      </section>

      <section className={styles.placeSection}><Reveal className={styles.placeInner}><div className={styles.placeWords}><p className={styles.micro}>Where we gather</p><h2>A place for<br /><i>our favourite people.</i></h2><p className={styles.venueName}>{wedding.event.venueName}</p><p className={styles.venueAddress}>{wedding.event.venueAddressLine1}</p><a href={wedding.event.googleMapsUrl} target="_blank" rel="noreferrer" className={styles.lightLink}>Find your way <MapPin size={16} /></a></div><div className={styles.placeDate}><span>{new Date(wedding.event.startIso).toLocaleDateString("en-GB",{day:"2-digit",timeZone:"Asia/Dhaka"})}</span><p>{new Date(wedding.event.startIso).toLocaleDateString("en-GB",{month:"long",year:"numeric",timeZone:"Asia/Dhaka"})}</p><small>{wedding.event.dayLabel} · {new Date(wedding.event.startIso).toLocaleTimeString("en-GB", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Dhaka" })} onwards</small><a href={calendar} target="_blank" rel="noreferrer" className={styles.calendarLink}><CalendarPlus size={15} /> Save the date</a></div></Reveal></section>

      <section className={styles.familySection}><Reveal><p className={styles.micro}>Two families, one celebration</p><h2>Rooted in love.<br /><i>Growing together.</i></h2><div className={styles.families}><div><span>The groom’s family</span><h3>{wedding.couple.groomFullName}</h3><p>Beloved son of<br />{wedding.sides.groom.parentsLine}</p></div><div><span>The bride’s family</span><h3>{wedding.couple.brideFullName}</h3><p>Beloved daughter of<br />{wedding.sides.bride.parentsLine}</p></div></div></Reveal></section>

      <footer className={styles.footer}><Reveal><p className={styles.micro}>Until we celebrate together</p><h2>With love<br /><i>&amp; a thousand duas.</i></h2><a href={calendar} target="_blank" rel="noreferrer" className={styles.footerButton}>Keep this day close <ArrowUpRight size={17} /></a><p className={styles.footerSign}>{pair}</p></Reveal><div className={styles.footerBottom}><span>{wedding.event.dateDisplay}</span><button type="button" onClick={replay}><RotateCcw size={12} /> Read the letter again</button></div></footer>
    </main>
    {opened && <div className={styles.controls}><button type="button" aria-label={audio.isPlaying ? "Mute music" : "Play music"} aria-pressed={audio.isPlaying} onClick={audio.toggle}>{audio.isPlaying ? <Volume2 size={15} /> : <VolumeX size={15} />}<span>{audio.isPlaying ? "Sound on" : "Sound off"}</span></button><button type="button" aria-label={paused ? "Play motion" : "Pause motion"} aria-pressed={!paused} onClick={() => setPaused(!paused)}>{paused ? <Play size={13} /> : <Pause size={13} />}</button></div>}
  </div>;
}
