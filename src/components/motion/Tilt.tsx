"use client";

/* Adapted from Tilt in motion-primitives (https://motion-primitives.com, MIT):
   the element leans towards the pointer on a spring. Still for touch and
   for readers who ask for reduced motion. */
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import type { PointerEvent, ReactNode } from "react";

export default function Tilt({ children, className = "", amount = 9 }: { children: ReactNode; className?: string; amount?: number }) {
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 160, damping: 18 });
  const sy = useSpring(y, { stiffness: 160, damping: 18 });
  const rotateY = useTransform(sx, [-0.5, 0.5], [-amount, amount]);
  const rotateX = useTransform(sy, [-0.5, 0.5], [amount, -amount]);

  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - r.left) / r.width - 0.5);
    y.set((e.clientY - r.top) / r.height - 0.5);
  };
  const leave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <div className={`tilt-scene ${className}`} onPointerMove={move} onPointerLeave={leave}>
      <motion.div style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}>{children}</motion.div>
    </div>
  );
}
