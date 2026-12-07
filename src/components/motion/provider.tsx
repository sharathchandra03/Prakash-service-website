"use client";
import { LazyMotion, domAnimation, MotionConfig } from "motion/react";

/** Loads only the DOM animation features (small bundle) and honours the visitor's reduced-motion setting. */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}
