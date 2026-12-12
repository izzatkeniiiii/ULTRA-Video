import React from "react";
import type { IconName } from "./content";

const paths: Record<IconName, string[]> = {
  problem: ["M32 8 L58 54 H6 Z", "M32 24 V38", "M32 46 V47"],
  brainstorm: ["M32 6 C20 6 14 15 14 23 C14 33 23 35 23 44 H41 C41 35 50 33 50 23 C50 15 44 6 32 6 Z", "M24 51 H40", "M27 58 H37"],
  solution: ["M32 6 L55 19 V45 L32 58 L9 45 V19 Z", "M21 32 L29 40 L44 24"],
  requirements: ["M14 10 H50 V58 H14 Z", "M24 6 H40 V14 H24 Z", "M22 26 H42", "M22 36 H42", "M22 46 H34"],
  flowchart: ["M22 6 H42 V20 H22 Z", "M32 20 V32", "M13 44 V32 H51 V44", "M4 44 H22 V58 H4 Z", "M42 44 H60 V58 H42 Z"],
  wireframe: ["M6 10 H58 V54 H6 Z", "M6 22 H58", "M22 22 V54", "M30 32 H50", "M30 42 H44"],
  code: ["M20 18 L6 32 L20 46", "M44 18 L58 32 L44 46", "M37 12 L27 52"],
  collaboration: ["M16 8 a6 6 0 1 0 0.1 0", "M16 44 a6 6 0 1 0 0.1 0", "M48 20 a6 6 0 1 0 0.1 0", "M16 20 V44", "M48 32 C48 44 30 40 20 48"],
  testing: ["M24 6 H40", "M27 6 V24 L10 52 Q8 58 15 58 H49 Q56 58 54 52 L37 24 V6", "M18 42 H46"],
  prototype: ["M32 4 C44 12 46 28 42 42 H22 C18 28 20 12 32 4 Z", "M22 32 L12 44 V52 L22 44", "M42 32 L52 44 V52 L42 44", "M32 16 a6 6 0 1 0 0.1 0", "M32 48 V60"],
  validated: ["M32 5 L54 13 V30 C54 45 44 54 32 59 C20 54 10 45 10 30 V13 Z", "M21 31 L29 39 L44 23"],
};

// Line icon that draws itself: progress 0 → 1.
export const Icon: React.FC<{ name: IconName; color: string; progress: number }> = ({
  name,
  color,
  progress,
}) => (
  <svg width={84} height={84} viewBox="0 0 64 64" fill="none" stroke={color} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round">
    {paths[name].map((d) => (
      <path key={d} d={d} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - progress} opacity={progress > 0.01 ? 1 : 0} />
    ))}
  </svg>
);
