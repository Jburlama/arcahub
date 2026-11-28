import { useId } from "react";

/** Thinker mark: half brain with circuit traces (from exemplo/design.html). */
export function ThinkerLogo({ className }: { className?: string }) {
  // Unique gradient ids so several logos on one page don't clash.
  const id = useId().replace(/:/g, "");
  const brain = `brain-${id}`;
  const circuit = `circuit-${id}`;
  return (
    <svg className={className} viewBox="0 0 500 500" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={brain} x1="50" y1="50" x2="450" y2="450" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="35%" stopColor="#0284c7" />
          <stop offset="70%" stopColor="#a855f7" />
          <stop offset="100%" stopColor="#ec4899" />
        </linearGradient>
        <linearGradient id={circuit} x1="280" y1="80" x2="460" y2="420" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#818cf8" />
          <stop offset="50%" stopColor="#c084fc" />
          <stop offset="100%" stopColor="#f43f5e" />
        </linearGradient>
      </defs>
      <path
        d="M285 28 C255 28 230 45 220 70 C195 55 160 62 145 92 C110 88 80 120 85 158 C50 180 40 230 65 270 C35 305 45 365 85 390 C80 425 110 455 145 458 C165 480 205 485 235 468 C255 480 275 475 285 465 Z"
        fill={`url(#${brain})`}
      />
      <g stroke="#ffffff" strokeWidth="16" strokeLinecap="round" opacity="0.95">
        <path d="M160 140 C185 130 205 155 210 170" />
        <path d="M115 230 C145 220 170 255 165 275" />
        <path d="M205 235 C220 220 250 225 255 245" />
        <path d="M125 340 C150 325 180 345 180 370" />
        <path d="M225 315 C245 320 265 340 255 365" />
        <path d="M225 405 C245 400 260 425 250 445" />
      </g>
      <g stroke={`url(#${circuit})`} strokeWidth="18" strokeLinecap="round" strokeLinejoin="round">
        <path d="M285 85 L370 85" />
        <path d="M285 170 L350 170 L350 140 L420 140" />
        <path d="M285 255 L380 255" />
        <path d="M285 340 L350 340 L350 375 L420 375" />
        <path d="M285 435 L375 435" />
      </g>
      <g fill={`url(#${circuit})`}>
        <circle cx="395" cy="85" r="28" />
        <circle cx="445" cy="140" r="28" />
        <circle cx="405" cy="255" r="28" />
        <circle cx="445" cy="375" r="28" />
        <circle cx="400" cy="435" r="28" />
      </g>
    </svg>
  );
}
