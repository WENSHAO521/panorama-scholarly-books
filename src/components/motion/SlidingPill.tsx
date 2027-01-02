"use client";

/* After AnimatedBackground in motion-primitives (https://motion-primitives.com,
   MIT): one background slides between the items of a group. Render it inside
   the active item, which must be `relative`; items of a group share an id. */
import { motion } from "motion/react";

export default function SlidingPill({ group, className = "bg-ink" }: { group: string; className?: string }) {
  return (
    <motion.span
      layoutId={group}
      aria-hidden="true"
      className={`absolute inset-0 -z-10 rounded-full ${className}`}
      transition={{ type: "spring", stiffness: 420, damping: 34 }}
    />
  );
}
