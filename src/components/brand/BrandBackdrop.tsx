import React, { useId } from 'react';

/**
 * The app's splash backdrop (z_building_mobile `BrandBackdrop` in lib/screens/auth/splash_screen.dart), drawn
 * as SVG: deep green gradient, a soft glow, three towers in street-level perspective with their floor grid,
 * and a network of glowing nodes along the bottom. Fills its positioned parent (cover).
 */
const W = 600;
const H = 800;

type Pt = [number, number];
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

// pts: bottom-left, bottom-right, top-right, top-left (fractions of W / H).
const TOWERS: { pts: Pt[]; a: string; b: string; floors: number; cols: number }[] = [
  { pts: [[-0.15, 1], [0.36, 1], [0.3, 0.3], [0.04, 0.38]], a: 'rgba(23,107,68,0.2)', b: 'rgba(35,146,92,0.3)', floors: 26, cols: 5 },
  { pts: [[0.42, 1], [1.12, 1], [0.93, 0.1], [0.55, 0.14]], a: 'rgba(32,144,88,0.25)', b: 'rgba(16,90,53,0.15)', floors: 34, cols: 7 },
  { pts: [[0.22, 1], [0.58, 1], [0.53, 0.52], [0.3, 0.55]], a: 'rgba(14,90,52,0.18)', b: 'rgba(24,138,80,0.25)', floors: 16, cols: 4 },
];

/** Small seeded generator so the network is the same on every render. */
function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rnd = seeded(7);
// The bottom third only, so the nodes stay clear of the headline and its paragraph.
const NODES: Pt[] = Array.from({ length: 16 }, () => [rnd() * W, H * (0.68 + rnd() * 0.3)]);
const LINKS: [Pt, Pt][] = [];
NODES.forEach((a, i) =>
  NODES.slice(i + 1).forEach((b) => {
    if (Math.hypot(a[0] - b[0], a[1] - b[1]) < W * 0.33) LINKS.push([a, b]);
  }),
);

const towerLines = (pts: Pt[], floors: number, cols: number) => {
  const lines: [Pt, Pt][] = [];
  for (let i = 1; i < floors; i++) lines.push([lerp(pts[0], pts[3], i / floors), lerp(pts[1], pts[2], i / floors)]);
  for (let j = 1; j < cols; j++) lines.push([lerp(pts[0], pts[1], j / cols), lerp(pts[3], pts[2], j / cols)]);
  return lines;
};

export const BrandBackdrop: React.FC<{ className?: string }> = ({ className }) => {
  const id = useId().replace(/:/g, '');
  return (
    <svg className={className} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0B8A50" />
          <stop offset="0.35" stopColor="#0F7A45" />
          <stop offset="0.7" stopColor="#075431" />
          <stop offset="1" stopColor="#033A21" />
        </linearGradient>
        <radialGradient id={`${id}-glow`} gradientUnits="userSpaceOnUse" cx={W * 0.5} cy={H * 0.42} r={W * 0.75}>
          <stop offset="0" stopColor="rgba(47,184,116,0.45)" />
          <stop offset="1" stopColor="rgba(47,184,116,0)" />
        </radialGradient>
        <linearGradient id={`${id}-shade`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.6" stopColor="rgba(2,46,26,0)" />
          <stop offset="1" stopColor="rgba(2,46,26,0.7)" />
        </linearGradient>
        {TOWERS.map((t, i) => (
          <linearGradient key={i} id={`${id}-t${i}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={t.a} />
            <stop offset="1" stopColor={t.b} />
          </linearGradient>
        ))}
        <filter id={`${id}-blur`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>

      <rect width={W} height={H} fill={`url(#${id}-bg)`} />
      <rect width={W} height={H} fill={`url(#${id}-glow)`} />

      {TOWERS.map((t, i) => {
        const pts = t.pts.map(([x, y]) => [x * W, y * H] as Pt);
        const poly = pts.map((p) => p.join(',')).join(' ');
        return (
          <g key={i}>
            <polygon points={poly} fill={`url(#${id}-t${i})`} />
            {towerLines(pts, t.floors, t.cols).map(([a, b], k) => (
              <line key={k} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="rgba(255,255,255,0.07)" strokeWidth="1" />
            ))}
            <polygon points={poly} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="1.2" />
          </g>
        );
      })}

      {LINKS.map(([a, b], i) => (
        <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="rgba(67,222,121,0.22)" strokeWidth="1" />
      ))}
      {NODES.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="4.5" fill="rgba(67,222,121,0.55)" filter={`url(#${id}-blur)`} />
          <circle cx={x} cy={y} r="1.8" fill="#B9F5CE" />
        </g>
      ))}

      <rect width={W} height={H} fill={`url(#${id}-shade)`} />
    </svg>
  );
};
