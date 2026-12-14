"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { ArrowDown, Phone, RotateCcw } from "lucide-react";
import { BreakingSeal } from "./BreakingSeal";
import { InvitationSong, type InvitationSongHandle } from "./InvitationSong";
import { InvitationMotionContext, useInvitationReducedMotion } from "./InvitationMotion";
import { DrawingPortrait, InkReadyContext, InkRun, writeTextTree } from "./ParchmentInk";
import styles from "./RoyalScrollInvitation.module.css";

const events = [["1:30 pm", "Guests arrival"], ["2:00 pm", "Lunch"], ["3:00 pm", "Greetings & photography"], ["4:00 pm", "Cake cutting"], ["5:00 pm", "Farewell & best wishes"]];
const maps = "https://www.google.com/maps/search/?api=1&query=Cumilla+Stadium+Convention+Center";
function Flourish() { return <div className={styles.flourish} aria-hidden="true"><span />❦<span /></div>; }

function AntiqueMapIcon() {
  return <svg className={styles.antiqueMap} viewBox="0 0 48 42" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M7 5Q13 2 18 5L27 3Q34 5 40 3L42 35Q36 33 31 36L22 34Q13 37 6 35Z" fill="#d8b787" strokeWidth="1.2" />
    <path d="M7 5Q4 8 6 13L5 28Q5 33 6 35M40 3Q43 8 41 14L42 35M18 5Q20 12 18 19Q16 27 22 34M27 3Q25 11 27 18Q29 26 31 36" strokeWidth=".8" opacity=".75" />
    <path d="M10 27Q14 23 18 25M22 18Q26 14 30 16T38 12M12 10Q15 12 17 10M32 27Q35 29 39 27" strokeWidth=".95" strokeDasharray="1.5 2.4" />
    <path d="m12 26 2.3-3.8 2.3 3.8M32 11l2-3 2 3m-2-3v7" strokeWidth=".8" />
    <circle cx="12" cy="26" r="1.4" fill="currentColor" stroke="none" />
    <path d="m34 26 1.4 2.5L38 30l-2.6 1.3L34 34l-1.3-2.7L30 30l2.7-1.5Z" fill="currentColor" stroke="none" />
  </svg>;
}

function AntiqueCompassIcon() {
  return <svg className={styles.antiqueCompass} viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="24" cy="24" r="19.5" strokeWidth="1.3" />
    <circle cx="24" cy="24" r="16.1" strokeWidth=".65" />
    <circle cx="24" cy="24" r="2.4" fill="#74502d" strokeWidth=".7" />
    <path d="m24 6 2.6 15.4L24 24l-2.6-2.6Zm18 18-15.4 2.6L24 24l2.6-2.6ZM24 42l-2.6-15.4L24 24l2.6 2.6ZM6 24l15.4-2.6L24 24l-2.6 2.6Z" fill="#82562e" strokeWidth=".6" />
    <path d="m11.5 11.5 9.5 7.3m15.5-7.3-7.3 9.5m7.3 15.5-9.5-7.3m-15.5 7.3 7.3-9.5" strokeWidth=".8" />
    <path d="M24 1v2M47 24h-2M24 47v-2M1 24h2" strokeWidth="1.2" />
  </svg>;
}

function Reveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  const reduced = useInvitationReducedMotion();
  return <motion.div className={className} initial={reduced ? false : { y: 5 }} whileInView={{ y: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: reduced ? 0 : 0.8, ease: [0.2, 0.65, 0.3, 1] }}>{writeTextTree(children)}</motion.div>;
}

function Etching({ index }: { index: number }) {
  return <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {index === 0 && <><path d="M20 81V38Q50-4 80 38V81M28 81V40Q50 9 72 40V81M28 81H72M50 26V81M32 46H45V66H32ZM55 46H68V66H55ZM16 85H84M12 90H88" /><path d="M18 40Q7 28 16 21Q24 18 26 27M82 40Q93 28 84 21Q76 18 74 27M45 16Q50 4 55 16M47 72h1m6 0h1" /></>}
    {index === 1 && <><ellipse cx="50" cy="61" rx="27" ry="14"/><ellipse cx="50" cy="61" rx="21" ry="10"/><path d="M24 53Q50 4 76 53ZM50 22V17M44 17H56M20 78H80M13 32V77M9 32V47Q13 55 17 47V32M84 32Q93 45 85 56V77M9 83Q50 93 91 83"/></>}
    {index === 2 && <><ellipse cx="50" cy="48" rx="28" ry="36"/><ellipse cx="50" cy="48" rx="24" ry="32"/><path d="M33 72Q35 59 43 59M57 59Q65 60 67 72M43 59Q34 49 40 38Q47 31 51 40Q57 31 63 40Q68 49 57 59M50 43V61M20 22l-6-6m66 6 6-6M20 75l-6 6m66-6 6 6M40 90Q50 82 60 90"/></>}
    {index === 3 && <><path d="M25 77V57H75V77ZM34 57V39H66V57ZM43 39V25H57V39ZM20 81H80M14 85H86M50 25V17M48 15Q44 9 50 5Q56 9 52 15M25 63q6 7 12 0q6 7 13 0q6 7 13 0q6 7 12 0M34 45q8 7 16 0q8 7 16 0M38 70v5m12-5v5m12-5v5"/></>}
    {index === 4 && <><path d="M17 64Q38 59 47 45Q47 30 59 29Q66 29 70 36L81 39L69 43Q65 63 45 66L29 81L34 65L16 72ZM47 45Q26 23 18 25Q19 43 36 52M45 66Q61 78 76 70M60 35h1M55 67Q63 55 78 57M64 62q-4-10 0-13m4 12q4-10 11-11"/></>}
    <path d="M27 94Q50 88 73 94M35 98Q50 93 65 98" opacity=".45" />
  </svg>;
}

export function RoyalScrollInvitation() {
  const [stage, setStage] = useState<"sealed" | "unrolling" | "zooming" | "open" | "unzooming" | "rolling">("sealed");
  const [closingOffset, setClosingOffset] = useState(0);
  const [rollHalfPercent, setRollHalfPercent] = useState(5);
  const [sheetWidths, setSheetWidths] = useState({ closed: 0, open: 0 });
  const parchment = useRef<HTMLElement>(null);
  const systemReduced = useReducedMotion();
  const [allowAnimations, setAllowAnimations] = useState(false);
  const reduced = Boolean(systemReduced && !allowAnimations);
  const song = useRef<InvitationSongHandle>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const open = stage === "open";
  const sealed = stage === "sealed";
  const duration = reduced ? 0 : 2.4;
  // One physical edge position drives both the paper mask and its rollers.
  const extension = useMotionValue(0);
  const zoom = useMotionValue(0);
  const paperWidth = useTransform(zoom, value => `${sheetWidths.closed + (sheetWidths.open - sheetWidths.closed) * value}px`);
  const closedUpper = 50 - rollHalfPercent;
  const upperEdge = useTransform(extension, value => `${closedUpper - (closedUpper + 12) * value}%`);
  const lowerEdge = useTransform(extension, value => `${100 - closedUpper + (closedUpper + 12) * value}%`);
  const paperClip = useTransform(extension, value => {
    const inset = Math.max(0, closedUpper - (closedUpper + 12) * value);
    return `inset(${inset}% 0 ${inset}% 0)`;
  });
  useLayoutEffect(() => {
    const measure = () => {
      const viewportWidth = document.documentElement.clientWidth;
      const rollerWidth = Math.min(viewportWidth - 8, 920);
      setRollHalfPercent((rollerWidth / 6.2 / 2 + 2) / window.innerHeight * 100);
      setSheetWidths({ closed: rollerWidth * .76, open: viewportWidth <= 600 ? viewportWidth - 32 : rollerWidth * .76 });
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);
  useEffect(() => {
    if (stage !== "unrolling" && stage !== "rolling") return;
    const closing = stage === "rolling";
    const playback = animate(extension, closing ? 0 : 1, {
      duration, delay: closing || reduced ? 0 : .45, ease: [.5, 0, .2, 1],
      onComplete: () => { setStage(closing ? "sealed" : "zooming"); },
    });
    return () => playback.stop();
  }, [stage, duration, reduced, extension]);
  useEffect(() => {
    if (stage !== "zooming" && stage !== "unzooming") return;
    const opening = stage === "zooming";
    const playback = animate(zoom, opening ? 1 : 0, {
      duration: reduced || sheetWidths.closed === sheetWidths.open ? 0 : 1.15,
      ease: [.22, .65, .25, 1],
      onComplete: () => setStage(opening ? "open" : "rolling"),
    });
    return () => playback.stop();
  }, [stage, reduced, sheetWidths.closed, sheetWidths.open, zoom]);
  useLayoutEffect(() => {
    if (stage === "unzooming") window.scrollTo({ top: 0, behavior: "instant" });
  }, [stage]);
  useEffect(() => {
    if (open) { heading.current?.focus({ preventScroll: true }); return; }
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, [open]);
  function unroll() { if (!sealed) return; void song.current?.play(); setStage("unrolling"); }
  function replay() {
    if (!open) return;
    song.current?.reset();
    setClosingOffset(window.scrollY);
    setStage("unzooming");
  }

  return <InvitationMotionContext.Provider value={reduced}><InkReadyContext.Provider value={stage === "zooming" || open || stage === "unzooming" || stage === "rolling"}><div className={styles.scene}>
    <motion.article ref={parchment} className={`${styles.parchment} ${!open ? styles.held : ""}`}
      style={{ clipPath: paperClip, ...(sheetWidths.closed ? { width: paperWidth } : {}) }}
      inert={!open} aria-hidden={!open}>
      <motion.div className={styles.ink} style={{ top: stage === "unzooming" || stage === "rolling" ? -closingOffset : 0 }} initial={false} animate={{ opacity: sealed || stage === "unrolling" ? 0 : 1 }} transition={{ duration: reduced || sealed || stage === "unrolling" ? 0 : 1, delay: 0 }}>
        <div className={styles.border} aria-hidden="true"><span>❧</span><span>❧</span></div>
        <Reveal className={styles.blessing}>
          <p className={styles.arabic} lang="ar" dir="rtl">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>
          <p className={styles.translation}>In the name of Allah,<br />the Most Gracious, the Most Merciful.</p>
        </Reveal>
        <header className={styles.hero}>
          <Reveal>
          <p className={styles.small}>With the blessings of our families</p>
          <Flourish />
          <h1 ref={heading} tabIndex={-1}><span>Mahadi</span><em>&amp;</em><span>Fahmida</span></h1>
          <p className={styles.heroLine}>A new chapter, written together</p>
          <p className={styles.date}>26.12.26</p>
          </Reveal>
          <DrawingPortrait className={styles.heroPortrait} src="/invitation/celebration.png" alt="Hand-drawn portrait of Mahadi holding Fahmida’s hand as she turns" />
          <a className={styles.readOn} href="#royal-invitation" aria-label="Continue reading the parchment"><ArrowDown size={20} /></a>
        </header>
        <section id="royal-invitation" className={styles.invitation}>
          <Reveal>
          <Flourish />
          <p>With hearts full of gratitude,<br />we cordially invite you to grace<br />the wedding reception of</p>
          <h2>Mahadi Hasan Chowdhury</h2>
          <p>Eldest son of<br />Md. Mustofa Zaman Chowdhury<br />&amp; Fatema Mazumder</p>
          </Reveal><Reveal>
          <p className={styles.ampersand}>&amp;</p>
          <h2>Fahmida Islam</h2>
          <p>Youngest daughter of<br />Iftikhar Islam &amp; Noorjahan Begum</p>
          </Reveal>
        </section>
        <Reveal>
        <figure className={styles.portrait}>
          <DrawingPortrait src="/invitation/portrait-embrace.png" loading="lazy" alt="Sepia hand-drawn portrait of Mahadi and Fahmida embracing beneath the trees" />
          <figcaption>Some moments become forever.</figcaption>
        </figure>
        </Reveal><Reveal>
        <section className={styles.venue}>
          <Flourish /><p className={styles.small}>The gathering</p><h2>A celebration of love</h2>
          <p className={styles.venueName}>Cumilla Stadium<br />Convention Center</p>
          <p>Beside Eidgah &amp; Stadium Swimming<br />Pool Complex, Cumilla–3500</p>
          <p className={styles.when}>Saturday, 26 December 2026<br />Guests arrive at half past one</p>
          <a className={styles.venueLink} href={maps} target="_blank" rel="noreferrer"><AntiqueMapIcon /><span>Find the venue</span><AntiqueCompassIcon /></a>
        </section>
        </Reveal>
        <section className={styles.programme}>
          <Reveal><Flourish /><h2>The afternoon unfolds</h2></Reveal>
          <ol className={styles.timeline} aria-label="Reception programme">
            <svg className={styles.timelineStem} viewBox="0 0 20 1000" preserveAspectRatio="none" aria-hidden="true"><motion.path d="M10 0C7 80 13 120 10 200S7 320 10 400S13 520 10 600S7 720 10 800S13 920 10 1000" fill="none" stroke="currentColor" strokeWidth="1" initial={reduced ? false : { pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: reduced ? 0 : 2.4 }} /></svg>
            {events.map(([time, label], index) => <motion.li key={time} initial={reduced ? false : { opacity: 0, x: index % 2 ? 16 : -16 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, amount: .5 }} transition={{ duration: reduced ? 0 : .85 }}>
              <div className={styles.timelineCopy}><h3><InkRun text={label} /></h3><time><InkRun text={time} /></time></div>
              <span className={styles.timelineMark} aria-hidden="true">✧</span>
              <div className={styles.timelineEtching}><Etching index={index} /></div>
            </motion.li>)}
          </ol>
        </section>
        <Reveal>
        <section className={styles.details}>
          <div><h2>A little finery</h2><p>Gentlemen: Formal attire<br />Ladies: Traditional attire</p></div>
          <div><h2>For your arrival</h2><p>Parking facilities<br />are available for our guests.</p></div>
        </section>
        </Reveal><Reveal>
        <figure className={styles.hands}>
          <DrawingPortrait src="/invitation/hands.png" loading="lazy" alt="Ink drawing of the couple’s hands, henna, wedding ring and bangles" />
        </figure>
        </Reveal><Reveal>
        <footer className={styles.footer}>
          <Flourish /><p>Your presence is truly<br />the best gift we could ask for.</p>
          <p className={styles.signature}>With love,<br />Mahadi &amp; Fahmida</p>
          <a className={styles.link} href="tel:01404094040"><Phone size={15} /> 01404094040</a>
          <button className={styles.replay} onClick={replay}><RotateCcw size={14} /> Roll up the parchment</button>
        </footer>
        </Reveal>
      </motion.div>
    </motion.article>

    <div className={styles.cover} role={!open ? "dialog" : undefined} aria-modal={!open ? true : undefined} aria-label={!open ? "Sealed royal parchment invitation" : undefined} data-scroll-stage={stage}>
      <motion.div className={`${styles.roll} ${styles.upper}`} aria-hidden="true" style={{ top: upperEdge }}><img src="/invitation/realistic-roller.png" alt="" draggable={false} /></motion.div>
      <motion.div className={`${styles.roll} ${styles.lower}`} aria-hidden="true" style={{ top: lowerEdge }}><img src="/invitation/realistic-roller.png" alt="" draggable={false} /></motion.div>
      <motion.div className={styles.ribbon} aria-hidden="true" initial={false} animate={{ scaleY: sealed ? 1 : 0, opacity: sealed ? 1 : 0 }} transition={{ duration: reduced ? 0 : 0.5, delay: reduced ? 0 : 0.15 }}><img src="/invitation/satin-ribbon.png" alt="" /></motion.div>
      <motion.button className={styles.seal} onClick={unroll} disabled={!sealed} tabIndex={sealed ? 0 : -1} aria-hidden={!sealed} initial={false} animate={{ opacity: sealed || stage === "unrolling" ? 1 : 0 }} transition={{ duration: reduced ? 0 : .25 }} aria-label="Break the wax seal and unroll the invitation"><BreakingSeal breaking={stage === "unrolling"}><img src="/invitation/realistic-seal.png" alt="Crimson wax seal with a crowned heraldic shield" /></BreakingSeal></motion.button>
      {sealed && reduced && <div className={styles.motionChoice}>Reduce Motion is on for this device.<button type="button" onClick={() => setAllowAnimations(true)}>Enable invitation animations</button></div>}
    </div>
    <InvitationSong ref={song} visible={open} />
  </div></InkReadyContext.Provider></InvitationMotionContext.Provider>;
}
