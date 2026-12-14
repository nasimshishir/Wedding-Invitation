"use client";

import { Children, cloneElement, createContext, isValidElement, useContext, useId, useRef, type ReactElement, type ReactNode } from "react";
import { motion, useInView } from "framer-motion";
import { useInvitationReducedMotion } from "./InvitationMotion";

export const InkReadyContext = createContext(false);

export function InkRun({ text, offset = 0 }: { text: string; offset?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const visible = useInView(ref, { once: true, amount: .3 });
  const ready = useContext(InkReadyContext);
  const reduced = useInvitationReducedMotion();
  const rtl = /[\u0600-\u06ff]/.test(text);
  const tokens = rtl ? [text] : text.split(/(\s+)/);
  const active = Boolean(reduced || (ready && visible));
  let word = offset;
  return <span ref={ref} data-ink-writing="true">{tokens.map((token, index) => {
    if (!token.trim()) return token;
    const order = word++;
    return <motion.span key={index} style={{ display: "inline-block" }} initial={false}
      animate={{ clipPath: active ? "inset(-.2em -.15em -.25em -.15em)" : rtl ? "inset(-.2em -.15em -.25em 100%)" : "inset(-.2em 100% -.25em -.15em)" }}
      transition={{ duration: reduced ? 0 : rtl ? 1.1 : .38, delay: reduced ? 0 : Math.min(order * .045, .7), ease: "linear" }}>{token}</motion.span>;
  })}</span>;
}

/** Keep complete words and Arabic shaping intact; preserve semantic text/layout. */
export function writeTextTree(children: ReactNode): ReactNode {
  function runs(nodes: ReactNode, cursor: { word: number }): ReactNode {
    return Children.map(nodes, node => {
      if (typeof node === "string") {
        const offset = cursor.word;
        cursor.word += node.trim().split(/\s+/).length;
        return <InkRun text={node} offset={offset} />;
      }
      if (!isValidElement(node) || typeof node.type !== "string") return node;
      const element = node as ReactElement<{ children?: ReactNode }>;
      return cloneElement(element, {}, runs(element.props.children, cursor));
    });
  }
  return Children.map(children, node => {
    if (!isValidElement(node) || typeof node.type !== "string") return node;
    const element = node as ReactElement<{ children?: ReactNode }>;
    const textBlock = ["p", "h1", "h2", "h3", "time", "figcaption"].includes(node.type);
    return cloneElement(element, {}, textBlock ? runs(element.props.children, { word: 0 }) : writeTextTree(element.props.children));
  });
}

const pencilSweep = Array.from({ length: 26 }, (_, row) => {
  const y = row * 4;
  return `${row ? "L" : "M"}${row % 2 ? 105 : -5} ${y}L${row % 2 ? -5 : 105} ${y + 1.3}`;
}).join(" ");

export function DrawingPortrait({ src, alt, className = "", loading }: { src: string; alt: string; className?: string; loading?: "lazy" }) {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref, { once: true, amount: .15 });
  const ready = useContext(InkReadyContext);
  const reduced = useInvitationReducedMotion();
  const mask = `pencil-${useId().replace(/:/g, "")}`;
  const active = Boolean(reduced || (ready && visible));
  return <div ref={ref} className={className} data-portrait-drawing="true" style={{ position: "relative" }}>
    <img src={src} alt={alt} loading={loading} style={{ display: "block", width: "100%", height: "auto", margin: 0, opacity: reduced ? 1 : .08, maskImage: "none" }} />
    {!reduced && <svg data-portrait-ink="true" aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}>
      <defs><mask id={mask} maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
        <motion.path d={pencilSweep} fill="none" stroke="white" strokeWidth="5.2" strokeLinecap="round" initial={false} animate={{ pathLength: active ? 1 : 0 }} transition={{ duration: 3.6, ease: "linear" }} />
        <motion.rect width="100" height="100" fill="white" initial={false} animate={{ opacity: active ? 1 : 0 }} transition={{ duration: .65, delay: active ? 3.1 : 0 }} />
      </mask></defs>
      <image href={src} x="0" y="0" width="100" height="100" preserveAspectRatio="none" mask={`url(#${mask})`} />
    </svg>}
    {!reduced && <motion.img data-portrait-fallback="true" src={src} alt="" aria-hidden="true" loading={loading}
      initial={false} animate={{ clipPath: active ? "inset(0 0% 0 0)" : "inset(0 100% 0 0)" }}
      transition={{ duration: 3.1, ease: "easeInOut" }} />}
  </div>;
}
