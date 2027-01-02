/* After ScrollReveal in React Bits (https://reactbits.dev, MIT + Commons
   Clause), done with CSS scroll-driven animation: the statement darkens word
   by word as it is read. Without support, or with reduced motion, it is
   simply ink. */
import type { CSSProperties } from "react";

export default function ScrollWords({ text, className = "" }: { text: string; className?: string }) {
  // Latin words stay whole; Chinese is taken character by character.
  const parts = text.match(/[\p{Script=Han}][，。、；：）」』]*|[^\s\p{Script=Han}]+\s*/gu) ?? [text];
  return (
    <p className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="scroll-words">
        {parts.map((w, i) => (
          <span key={i} style={{ "--at": `${15 + (i / parts.length) * 30}%` } as CSSProperties}>{w}</span>
        ))}
      </span>
    </p>
  );
}
