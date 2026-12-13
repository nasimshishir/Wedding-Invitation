"use client";

import { motion } from "framer-motion";
import { BreakingSeal } from "./BreakingSeal";
import styles from "./AntiqueScroll.module.css";

export function AntiqueScroll({ opening, still, onOpen }: { opening: boolean; still: boolean; onOpen: () => void }) {
  const duration = still ? 0 : 2;
  return <>
    <div className={styles.backdrop} aria-hidden="true" />
    <div className={styles.cover} role="dialog" aria-modal="true" aria-label="Sealed parchment scroll">
      <motion.div className={styles.paperTop} aria-hidden="true" initial={false} animate={{ y: opening ? "-110%" : 0 }} transition={{ duration, delay: still ? 0 : 0.65, ease: [0.45, 0.05, 0.2, 1] }} />
      <motion.div className={styles.paperBottom} aria-hidden="true" initial={false} animate={{ y: opening ? "110%" : 0 }} transition={{ duration, delay: still ? 0 : 0.65, ease: [0.45, 0.05, 0.2, 1] }} />
      <motion.div className={`${styles.roll} ${styles.topRoll}`} aria-hidden="true" initial={false} animate={{ top: opening ? "-15%" : "5%", rotateX: opening ? -280 : 0 }} transition={{ duration, delay: still ? 0 : 0.65, ease: [0.45, 0.05, 0.2, 1] }}><span /><i /></motion.div>
      <motion.div className={`${styles.roll} ${styles.bottomRoll}`} aria-hidden="true" initial={false} animate={{ top: opening ? "115%" : "95%", rotateX: opening ? 280 : 0 }} transition={{ duration, delay: still ? 0 : 0.65, ease: [0.45, 0.05, 0.2, 1] }}><span /><i /></motion.div>
      <motion.div className={styles.ribbon} aria-hidden="true" initial={false} animate={{ scaleX: opening ? 0 : 1, rotate: opening ? -9 : -2 }} transition={{ duration: still ? 0 : 0.65, delay: still ? 0 : 0.25 }} />
      <button type="button" className={styles.sealButton} aria-label="Break the wax seal and unroll invitation" disabled={opening} onClick={onOpen}>
        <BreakingSeal breaking={opening}><img src="/sample-5/royal-wax-seal.png" alt="Antique burgundy wax seal with a golden fleur-de-lis" draggable={false} /></BreakingSeal>
      </button>
    </div>
  </>;
}
