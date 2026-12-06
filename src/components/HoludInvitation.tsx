"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CalendarPlus, ChevronDown, MapPin, Pause, Play, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { WEDDING_CONFIG as wedding } from "@/config/wedding";
import { calendarTimestamp } from "@/lib/calendar";
import { useAmbientChime } from "./AmbientChime";
import envelope from "./CinematicInvitation.module.css";
import styles from "./HoludInvitation.module.css";

const art = (name: string) => `/sample-3/${name}`;
const couple = `${wedding.couple.groomFirstName} and ${wedding.couple.brideFirstName}`;
// Demonstration schedule for this Holud sample; it does not change the wedding configuration.
const timeline = [
  { time: "4:30 PM", title: "The Holud Begins", image: "welcome-sign.png" },
  { time: "5:00 PM", title: "Appetizers & Refreshments", image: "flower-pots.png" },
  { time: "6:00 PM", title: "The Couple’s Grand Entry", image: "entry.png" },
  { time: "7:00 PM", title: "Traditional Rituals", image: "ritual.png" },
  { time: "8:00 PM", title: "Music & Celebration", image: "music.svg" },
  { time: "9:00 PM", title: "Dinner with Family & Friends", image: "dinner.png" },
];

function Reveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  const reduced = useReducedMotion();
  return <motion.div className={className} initial={reduced ? false : { opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.1 }} transition={{ duration: 0.7 }}>{children}</motion.div>;
}

function Layer({ name, className = "", sway = false }: { name: string; className?: string; sway?: boolean }) {
  return <img alt="" aria-hidden="true" draggable={false} src={art(name)} className={`${styles.layer} ${sway ? styles.sway : ""} ${className}`} />;
}

function Countdown() {
  const [remaining, setRemaining] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setRemaining(Math.max(0, new Date(wedding.event.startIso).getTime() - Date.now()));
    tick(); const timer = setInterval(tick, 1000); return () => clearInterval(timer);
  }, []);
  const cells = remaining === null ? [null, null, null, null] : [Math.floor(remaining / 86400000), Math.floor(remaining / 3600000) % 24, Math.floor(remaining / 60000) % 60, Math.floor(remaining / 1000) % 60];
  return <div className={styles.clock} role="timer" aria-label="Time until the celebration">{cells.map((value, i) => <div key={i}><span>{value === null ? "––" : String(value).padStart(2, "0")}</span><small>{["Days", "Hours", "Minutes", "Seconds"][i]}</small></div>)}</div>;
}

export function HoludInvitation() {
  const [stage, setStage] = useState<"sealed" | "opening" | "open">("sealed");
  const [paused, setPaused] = useState(false);
  const reduced = useReducedMotion();
  const audio = useAmbientChime();
  const heading = useRef<HTMLHeadingElement>(null);
  const opened = stage === "open";
  useEffect(() => {
    if (opened) return;
    const previous = document.body.style.overflow; document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, [opened]);
  useEffect(() => {
    if (stage !== "opening") return;
    const timer = setTimeout(() => setStage("open"), reduced ? 100 : 1500);
    return () => clearTimeout(timer);
  }, [stage, reduced]);
  useEffect(() => { if (opened) heading.current?.focus({ preventScroll: true }); }, [opened]);

  function open() { if (stage !== "sealed") return; audio.start(); setStage("opening"); }
  function replay() { audio.stop(); setStage("sealed"); window.scrollTo({ top: 0, behavior: "instant" }); }
  const date = new Date(wedding.event.startIso);
  const day = date.toLocaleDateString("en-GB", { day: "2-digit", timeZone: "Asia/Dhaka" });
  const month = date.toLocaleDateString("en-GB", { month: "long", timeZone: "Asia/Dhaka" });
  const calendar = `https://calendar.google.com/calendar/render?${new URLSearchParams({ action: "TEMPLATE", text: `${couple} — Gaye Holud`, dates: `${calendarTimestamp(wedding.event.startIso)}/${calendarTimestamp(wedding.event.endIso)}`, location: `${wedding.event.venueName}, ${wedding.event.venueAddressLine1}`, details: "Join our families for an evening of colour, love and celebration." })}`;

  return <div className={`${styles.page} ${paused || reduced ? styles.paused : ""}`}>
    <div className={styles.card}>
      <AnimatePresence>{!opened && <motion.div className={envelope.envelope} role="dialog" aria-modal="true" aria-label="Open your Holud invitation" exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
        <div className={envelope.paperBacking} />
        {[
          { name: "left-flap.webp", className: envelope.leftFlap, to: { x: "-110%", opacity: 0 } },
          { name: "right-flap.webp", className: envelope.rightFlap, to: { x: "110%", opacity: 0 } },
          { name: "bottom-flap.webp", className: envelope.bottomFlap, to: { y: "110%", opacity: 0 } },
          { name: "envelope-top.webp", className: envelope.topFlap, to: { rotateX: 180, opacity: 0 } },
        ].map(flap => <motion.img key={flap.name} className={flap.className} src={`/sample-2/${flap.name}`} alt="" initial={false} animate={stage === "opening" ? flap.to : { x: 0, y: 0, rotateX: 0, opacity: 1 }} transition={{ duration: reduced ? 0 : 1.15 }} />)}
        <motion.button type="button" autoFocus className={`${envelope.sealButton} ${styles.seal}`} aria-label="Open Holud invitation" disabled={stage === "opening"} onClick={open} animate={{ opacity: stage === "opening" ? 0 : 1, scale: stage === "opening" ? 1.1 : 1 }}>
          <img src={art("gold-seal.png")} alt="Golden floral wax seal" /><span>Click to Open</span>
        </motion.button>
      </motion.div>}</AnimatePresence>

      <main inert={!opened} aria-hidden={!opened}>
        <section className={styles.hero} aria-label="Gaye Holud invitation">
          <Layer name="carpet.png" className={styles.carpet} />
          <Layer name="stage.png" className={styles.stage} />
          <Layer name="parasol.png" className={styles.parasolLeft} sway />
          <Layer name="parasol.png" className={styles.parasolRight} sway />
          <Layer name="flower-pots.png" className={styles.potsLeft} />
          <Layer name="flower-pots.png" className={styles.potsRight} />
          <Layer name="welcome-sign.png" className={styles.sign} />
          <Layer name="couple.png" className={styles.couple} />
          <Layer name="garlands.png" className={styles.garlands} sway />
          <Layer name="holud-lettering.png" className={styles.bengali} />
          <Layer name="flower-border.png" className={styles.heroFlowers} sway />
          <motion.div className={styles.heroText} initial={false} animate={{ opacity: opened ? 1 : 0, y: opened ? 0 : 12 }} transition={{ duration: 1, delay: 0.25 }}>
            <p className={styles.day}>{day}</p><p className={styles.month}>{month}</p>
            <h1 ref={heading} tabIndex={-1}>{couple}</h1>
          </motion.div>
          <a className={styles.scrollCue} href="#holud-countdown" aria-label="Explore the invitation"><ChevronDown /><ChevronDown /></a>
        </section>

        <section id="holud-countdown" className={styles.countdownSection}>
          <Layer name="floral-arch.png" className={styles.arch} />
          <Layer name="beads.png" className={styles.beads} sway />
          <Layer name="flower-border.png" className={styles.countdownFlowers} sway />
          <Layer name="dhol-girl.png" className={styles.dholGirl} />
          <Layer name="rangoli.png" className={styles.rangoli} />
          <Layer name="welcome-sign.png" className={styles.countdownSign} />
          <Reveal className={styles.countdownCopy}><img className={styles.countdownTitle} src={art("countdown-lettering.png")} alt="The Countdown" /><h2>To forever has begun…</h2><Countdown /></Reveal>
        </section>

        <section className={styles.venue}>
          <Reveal><div className={styles.sectionTitle}><img src={art("the-script.png")} alt="The" /><h2>Venue</h2></div>
            <h3>{wedding.event.venueName}</h3><p>A joyful space to celebrate<br />with family and friends</p>
            <img className={styles.venuePhoto} src={art("venue.jpg")} alt="Illustrative Holud stage decorated with yellow flowers" />
            <p className={styles.address}>{wedding.event.venueAddressLine1}</p>
            <a className={styles.mapButton} href={wedding.event.googleMapsUrl} target="_blank" rel="noreferrer"><MapPin size={17} /> Google Map</a>
          </Reveal>
          <img src={art("hanging-pots.png")} alt="" className={styles.hangingPots} />
        </section>

        <section className={styles.timelineSection}>
          <Layer name="floral-vine.png" className={styles.vine} />
          <Reveal><div className={styles.timelineHeading}><span>Holud</span><h2>Timeline</h2></div></Reveal>
          <ol className={styles.timeline}>{timeline.map((event, i) => <motion.li key={event.title} initial={reduced ? false : { opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.25 }} transition={{ duration: 0.6 }}>
            <div className={styles.eventCopy}><h3>{event.title}</h3><time>{event.time}</time></div><span className={styles.dot} /><img src={art(event.image)} alt="" className={styles.eventArt} />
            {i === 0 && <img src={art("marigolds.png")} alt="" className={styles.markerFlowers} />}
          </motion.li>)}</ol>
        </section>

        <section className={styles.details}>
          <Reveal><h2>Meet the Couple</h2><p className={styles.detailIntro}>Two families. A thousand happy moments.<br />One beautiful beginning.</p>
            <div className={styles.coupleDetails}><div><span>The groom</span><h3>{wedding.couple.groomFullName}</h3><p>Son of<br />{wedding.sides.groom.parentsLine}</p></div><div><span>The bride</span><h3>{wedding.couple.brideFullName}</h3><p>Daughter of<br />{wedding.sides.bride.parentsLine}</p></div></div>
            <h2 className={styles.dressTitle}>A Little Colour, A Lot of Joy</h2><p>Come dressed in sunshine.<br />Yellow, marigold, pink, and a touch of green.</p>
            <div className={styles.swatches} aria-label="Suggested attire colours">{[{color:"#f4cb43",name:"Sunshine yellow"},{color:"#c96727",name:"Marigold orange"},{color:"#b92f70",name:"Festive pink"},{color:"#75814c",name:"Leaf green"}].map(swatch=><span key={swatch.name} style={{backgroundColor:swatch.color}} role="img" aria-label={swatch.name} />)}</div><p className={styles.optional}>A little inspiration — wear what makes you happy.</p>
          </Reveal>
        </section>

        <section className={styles.closing}>
          <Layer name="beads.png" className={styles.closingBeads} />
          <Reveal><p className={styles.eyebrow}>Let the celebrations begin</p><h2>Bring your smiles.<br />We’ll bring the sunshine.</h2><p>With love, {couple}<br />and both our families</p><p>{wedding.event.dateDisplay}</p><a className={styles.mapButton} href={calendar} target="_blank" rel="noreferrer"><CalendarPlus size={16} /> Save the date</a></Reveal>
          <Layer name="flower-border.png" className={styles.closingFlowers} sway />
          <button className={styles.replay} type="button" onClick={replay}><RotateCcw size={13} /> Open the envelope again</button>
        </section>
      </main>
      {opened && <div className={styles.controls}><button type="button" onClick={audio.toggle} aria-pressed={audio.isPlaying} aria-label={audio.isPlaying?"Mute music":"Play music"}>{audio.isPlaying?<Volume2 size={20}/>:<VolumeX size={20}/>}</button><button type="button" onClick={()=>setPaused(!paused)} aria-pressed={!paused} aria-label={paused?"Play animation":"Pause animation"}>{paused?<Play size={17}/>:<Pause size={17}/>}</button></div>}
    </div>
  </div>;
}
