"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CalendarDays, MapPin, RotateCcw } from "lucide-react";
import { WEDDING_CONFIG as wedding } from "@/config/wedding";
import { calendarTimestamp } from "@/lib/calendar";
import styles from "./EmbroideredReferenceInvitation.module.css";

const art = (file: string) => `/sample-4/reference/${file}`;
const pair = `${wedding.couple.groomFirstName} & ${wedding.couple.brideFirstName}`;
const fullDate = new Date(wedding.event.startIso).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Dhaka" });

function Reveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  const reduced = useReducedMotion();
  return <motion.div className={className} initial={reduced ? false : { opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ amount: 0.15, once: true }} transition={{ duration: 0.9, ease: "easeOut" }}>{children}</motion.div>;
}

function CoupleNames({ className = "" }: { className?: string }) {
  return <div className={`${styles.coupleNames} ${className}`}><span>{wedding.couple.groomFirstName}</span><span>&amp;</span><span>{wedding.couple.brideFirstName}</span></div>;
}

function Countdown() {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setLeft(Math.max(0, new Date(wedding.event.startIso).getTime() - Date.now()));
    tick(); const timer = setInterval(tick, 1000); return () => clearInterval(timer);
  }, []);
  const values = left === null ? [null, null, null, null] : [Math.floor(left / 86400000), Math.floor(left / 3600000) % 24, Math.floor(left / 60000) % 60, Math.floor(left / 1000) % 60];
  return <div className={styles.clock} role="timer" aria-label="Time until the wedding">{values.map((value, i) => <div key={i}><span>{value === null ? "––" : String(value).padStart(2, "0")}</span><small>{["Days", "Hours", "Minutes", "Seconds"][i]}</small></div>)}</div>;
}

function Panel({ children, className = "", outerClass = "" }: { children: ReactNode; className?: string; outerClass?: string }) {
  return <section className={`${styles.section} ${outerClass}`}><div className={`${styles.canvas} ${className}`}>{children}</div></section>;
}

const timeline = [
  { title: "Guests arrive for a warm welcome", time: wedding.timeline[0].time, image: "arrival.png" },
  { title: "The sacred Nikah ceremony", time: wedding.timeline[1].time, image: "rings.png" },
  { title: "Tea & refreshments", time: "6:00 PM", image: "refreshments.png" },
  { title: "Reception and dinner", time: wedding.timeline[2].time, image: "dancing.png" },
  { title: "Photo session", time: "8:00 PM", image: "camera.png" },
  { title: "Farewell & blessings", time: wedding.timeline[3].time, image: "farewell.png" },
];

export function EmbroideredReferenceInvitation() {
  const [stage, setStage] = useState<"closed" | "opening" | "open">("closed");
  const [attendance, setAttendance] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const reduced = useReducedMotion();
  const heroTitle = useRef<HTMLHeadingElement>(null);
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
  useEffect(() => { if (opened) heroTitle.current?.focus({ preventScroll: true }); }, [opened]);
  const calendar = `https://calendar.google.com/calendar/render?${new URLSearchParams({ action: "TEMPLATE", text: `${pair} — ${wedding.event.title}`, dates: `${calendarTimestamp(wedding.event.startIso)}/${calendarTimestamp(wedding.event.endIso)}`, location: `${wedding.event.venueName}, ${wedding.event.venueAddressLine1}`, details: "Join our families for our Nikah and wedding reception." })}`;
  function replay() { window.scrollTo({ top: 0, behavior: "instant" }); setStage("closed"); }

  return <div className={styles.page}>
    <AnimatePresence>{!opened && <motion.div className={styles.cover} role="dialog" aria-modal="true" aria-label="Open the embroidered invitation" animate={{ backgroundColor: stage === "opening" ? "rgba(227,219,208,0)" : "rgba(227,219,208,1)" }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
      <div className={styles.coverCanvas}>
        <motion.div className={styles.leftDoor} initial={false} animate={stage === "opening" ? { rotateY: -110, x: "-15%" } : { rotateY: 0, x: 0 }} transition={{ duration: reduced ? 0 : 1.35, ease: [0.22, 1, 0.36, 1] }}><img src={art("cover-left.png")} alt="" /></motion.div>
        <motion.div className={styles.rightDoor} initial={false} animate={stage === "opening" ? { rotateY: 110, x: "15%", opacity: 0 } : { rotateY: 0, x: 0, opacity: 1 }} transition={{ duration: reduced ? 0 : 1.35, ease: [0.22, 1, 0.36, 1] }}><img src={art("cover-personalized.png")} alt="Sage linen cover with an ivory and gold Z and A monogram" /></motion.div>
        <motion.button autoFocus type="button" aria-label="Tap to open the invitation" className={styles.openButton} onClick={() => setStage("opening")} disabled={stage === "opening"} animate={{ opacity: stage === "opening" ? 0 : 1 }}><span>Tap to open</span></motion.button>
      </div>
    </motion.div>}</AnimatePresence>

    <main inert={!opened} aria-hidden={!opened}>
      <Panel outerClass={styles.heroOuter} className={styles.hero}>
        <img className={styles.fullArtwork} src={art("hero-villa.png")} alt="Embroidered ivory curtains above a villa, fountain and roses" />
        <motion.h1 ref={heroTitle} tabIndex={-1} className={styles.heroNames} initial={false} animate={{ opacity: opened ? 1 : 0 }} transition={{ duration: 1.2 }}><CoupleNames /></motion.h1>
        <motion.p className={styles.heroDate} initial={false} animate={{ opacity: opened ? 1 : 0 }} transition={{ duration: 1.2, delay: 0.2 }}>{wedding.event.dateDisplay}</motion.p>
      </Panel>

      <Panel outerClass={styles.welcomeOuter} className={styles.welcome}>
        <img className={styles.swans} src={art("welcome-swans.png")} alt="Embroidered swans framed by mauve flowers, green leaves and pearls" />
        <Reveal className={styles.welcomeCopy}><h2>Welcome to our<br />wedding</h2><p>We are so excited to celebrate this magical day with you, surrounded by those we love</p></Reveal>
      </Panel>

      <Panel outerClass={styles.countdownOuter} className={styles.countdown}>
        <img className={styles.countdownTop} src={art("countdown-top.png")} alt="" />
        <Reveal className={styles.clockCopy}><h2>Countdown</h2><Countdown /></Reveal>
        <img className={styles.pearlBorder} src={art("pearl-border.png")} alt="" />
        <Reveal className={styles.familyInvite}><p>Together with their families</p><CoupleNames /><p>invite you to celebrate their marriage</p><p className={styles.fullDate}>{fullDate}</p></Reveal>
      </Panel>

      <Panel outerClass={styles.ceremonyOuter} className={styles.ceremony}>
        <img className={styles.ceremonyFrame} src={art("ceremony-frame.webp")} alt="Silk floral and pearl invitation frame" />
        <Reveal className={styles.ceremonyHeading}><h2>Ceremony<br />&amp; Reception</h2></Reveal>
        <Reveal className={styles.celebrateLabel}><p>Where we celebrate</p></Reveal>
        <Reveal className={styles.venueName}><h3>{wedding.event.venueName}</h3></Reveal>
        <Reveal className={styles.venueAddress}><p>{wedding.event.venueAddressLine1}</p></Reveal>
        <Reveal className={styles.ceremonyDate}><p>{fullDate}</p></Reveal>
        <Reveal className={styles.ceremonyTimes}><p>Ceremony · {wedding.timeline[1].time}<br />Reception · {wedding.timeline[2].time}</p></Reveal>
        <Reveal className={styles.primaryMap}><a href={wedding.event.googleMapsUrl} target="_blank" rel="noreferrer"><MapPin size={17} /> Google Maps</a></Reveal>
        <Reveal className={styles.primaryCalendar}><a href={calendar} target="_blank" rel="noreferrer"><CalendarDays size={18} /> Add to calendar</a></Reveal>
        <img className={styles.hangingFlowers} src={art("hanging-flowers.webp")} alt="" />
        <Reveal className={styles.dressHeading}><h2>Dress Code</h2><h3>{wedding.dressCode.subtitle}</h3></Reveal>
        <Reveal className={styles.dressNote}><p>{wedding.dressCode.description}</p></Reveal>
      </Panel>

      <Panel outerClass={styles.attireOuter} className={styles.attire}><Reveal><img src={art("formal-attire.webp")} className={styles.attireArt} alt="Illustrated wedding guests in formal attire" /></Reveal></Panel>

      <Panel outerClass={styles.storyOuter} className={styles.story}>
        <img className={styles.storyArch} src={art("story-arch.png")} alt="" />
        <Reveal className={styles.storyCopy}><h2>Our Story</h2><p>Together with our families, we are beginning a new chapter filled with love, kindness and duas. We look forward to celebrating this special day with the people who mean the most to us.</p></Reveal>
      </Panel>

      <Panel outerClass={styles.timelineOuter} className={styles.timelinePanel}>
        <Reveal className={styles.timelineHeading}><h2>Time line</h2></Reveal>
        <ol className={styles.timeline}>{timeline.map(event => <li key={event.title}><div className={styles.timelineText}><h3>{event.title}</h3><time>{event.time}</time></div><span className={styles.dot} /><img src={art(event.image)} alt="" /></li>)}</ol>
        <Reveal className={styles.timelineNote}><p>Our wedding ceremony will be followed by tea, light refreshments and warm conversations, before dinner and a joyful celebration with both families.</p></Reveal>
      </Panel>

      <Panel outerClass={styles.gatheringOuter} className={styles.gathering}>
        <img className={styles.roseDivider} src={art("rose-divider.png")} alt="" />
        <Reveal className={styles.gatheringHeading}><h2>Recovery Day</h2></Reveal>
        <Reveal className={styles.gatheringLabel}><p>More time together</p></Reveal>
        <img className={styles.villaArt} src={art("villa.png")} alt="Embroidered villa surrounded by trees and flowers" />
        <Reveal className={styles.gatheringVenue}><h3>Details to follow</h3></Reveal>
        <Reveal className={styles.gatheringSubtitle}><p>With family &amp; friends</p></Reveal>
        <Reveal className={styles.gatheringDate}><p>To be confirmed</p><p>Time to follow</p></Reveal>
        <Reveal className={styles.gatheringDetails}><h3>Hosted by both families</h3><p>Dhaka</p><p>We hope to share a little more time together after the celebration. Any additional gathering details will be shared by the families.</p></Reveal>
        <Reveal className={styles.secondaryMap}><a href={wedding.event.googleMapsUrl} target="_blank" rel="noreferrer"><MapPin size={17} /> Google Maps</a></Reveal>
        <Reveal className={styles.secondaryCalendar}><a href={calendar} target="_blank" rel="noreferrer"><CalendarDays size={18} /> Add to calendar</a></Reveal>
      </Panel>

      <Panel outerClass={styles.blessingOuter} className={styles.blessing}>
        <img className={styles.blessingFrame} src={art("gifts-frame.png")} alt="Ivory ribbon and embroidered floral frame" />
        <Reveal className={styles.blessingCopy}><h2>Duas &amp; Blessings</h2><p>Your presence and heartfelt duas mean the world to us. We look forward to celebrating this blessed beginning with you and both our families.</p></Reveal>
      </Panel>

      <Panel outerClass={styles.rsvpOuter} className={styles.rsvp}>
        <img className={styles.envelopeArt} src={art("envelope.png")} alt="Embroidered envelope with a pearl wax seal" />
        <img className={styles.topiaryArt} src={art("topiary.png")} alt="" />
        <form className={styles.rsvpForm} onSubmit={event => { event.preventDefault(); setSubmitted(true); }}>
          <h2>RSVP</h2><p className={styles.rsvpSubtitle}>Kindly respond by {wedding.event.rsvpDeadline}</p>
          {submitted ? <div className={styles.response} role="status"><h3>Thank you for trying the invitation.</h3><p>This is a sample preview. Your response has not been sent to the families.</p><button type="button" onClick={() => setSubmitted(false)}>Edit sample response</button></div> : <><fieldset><legend>Will you attend? <span>*</span></legend><label><input required type="radio" name="attendance" value="yes" checked={attendance === "yes"} onChange={() => setAttendance("yes")} /> Joyfully attending</label><label><input required type="radio" name="attendance" value="no" checked={attendance === "no"} onChange={() => setAttendance("no")} /> Regretfully declines</label></fieldset><label className={styles.field}>Number of guests<input type="number" name="guests" min="1" max="20" defaultValue="1" disabled={attendance === "no"} aria-label="Number of guests" /></label><label className={styles.field}>Message to the couple<textarea name="message" placeholder="Share your wishes…" maxLength={2000} /></label><button type="submit" className={styles.send}>Send RSVP</button><p className={styles.previewNote}>Sample preview only. Responses are not sent or saved.</p></>}
        </form>
      </Panel>

      <Panel outerClass={styles.footerOuter} className={styles.footer}>
        <Reveal className={styles.footerNames}><h2>{pair}</h2><p>{wedding.event.dateDisplay}</p></Reveal>
        <img className={styles.footerGarden} src={art("footer-garden.png")} alt="An embroidered estate garden" />
        <p className={styles.referenceCredit}>Design reference: <a href="https://events.qutum.store/859191" target="_blank" rel="noreferrer">Qutum</a></p>
        <button type="button" className={styles.replay} onClick={replay}><RotateCcw size={12} /> Open again</button>
      </Panel>
    </main>
  </div>;
}
