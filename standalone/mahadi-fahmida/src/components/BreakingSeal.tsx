"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { useInvitationReducedMotion } from "./InvitationMotion";
import styles from "./BreakingSeal.module.css";

/** Animate the existing seal artwork as two interlocking broken pieces. */
export function BreakingSeal({ breaking, children }: { breaking: boolean; children: ReactNode }) {
  const reduced = useInvitationReducedMotion();
  return <span className={styles.seal} data-seal-state={breaking ? "broken" : "intact"}>
    <span className={styles.intact} style={{ visibility: breaking ? "hidden" : "visible" }}>{children}</span>
    {breaking && !reduced && <span className={styles.fragments} aria-hidden="true">
      <motion.span className={styles.left} initial={{ x: 0, y: 0, rotate: 0, opacity: 1 }} animate={{ x: -38, y: 55, rotate: -24, opacity: [1, 1, 0] }} transition={{ duration: 0.65, times: [0, 0.55, 1], ease: "easeIn" }}>{children}</motion.span>
      <motion.span className={styles.right} initial={{ x: 0, y: 0, rotate: 0, opacity: 1 }} animate={{ x: 38, y: 65, rotate: 28, opacity: [1, 1, 0] }} transition={{ duration: 0.7, times: [0, 0.55, 1], ease: "easeIn" }}>{children}</motion.span>
    </span>}
  </span>;
}
