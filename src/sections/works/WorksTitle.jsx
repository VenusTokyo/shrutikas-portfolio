import { useMemo, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import ScrubbedLine from './ScrubbedLine';
import { throughPoints, continuing, TITLE_EXIT } from '../../lib/workLine';
import { useFrameSize } from '../../hooks/useFrameSize';

// The lettering: 92% of the width, centred, with its middle 70% of the way
// down the screen. Its own size is 3141 x 763.
const SPAN = 0.92;
const MIDDLE = 0.7;
const RATIO = 763 / 3141;

const INK = '#274270';
const PAPER = '#fbf8ec';
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const r = (n) => Math.round(n * 10) / 10;

/**
 * The rod, in the frame's pixels: a bent pole coming in from the left edge,
 * rising over the top of the screen and drooping at the tip, the way a rod
 * does with something on the line. Returns the pole as a tapered ink shape,
 * where its reel and rings go, and the tip the line hangs from.
 */
function rod(w, h) {
  // Thicker on a big screen, never thinner than reads as a rod on a phone.
  const s = clamp(Math.min(w / 1280, h / 800), 0.55, 1.3);
  const p0 = [-0.02 * w, h * 0.46];
  const p1 = [w * 0.62, h * 0.02];
  const p2 = [w * TITLE_EXIT - 4 * s, h * 0.15];
  const at = (t) => {
    const u = 1 - t;
    return [
      u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0],
      u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1],
    ];
  };
  // The unit normal on the underside of the pole (the side facing down).
  const under = (t) => {
    const dx = 2 * (1 - t) * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]);
    const dy = 2 * (1 - t) * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]);
    const len = Math.hypot(dx, dy) || 1;
    const n = [-dy / len, dx / len];
    return n[1] > 0 ? n : [-n[0], -n[1]];
  };
  // Tapering from the butt to a fine tip, with a fatter cork grip at the butt.
  const width = (t) => (t < 0.13 ? 15 : 10 - 7.6 * ((t - 0.13) / 0.87)) * s;
  const N = 60;
  const top = [];
  const bottom = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const [x, y] = at(t);
    const [nx, ny] = under(t);
    const half = width(t) / 2;
    top.push([x - nx * half, y - ny * half]);
    bottom.push([x + nx * half, y + ny * half]);
  }
  const outline = [...top, ...bottom.reverse()];
  const pole = `M${outline.map(([x, y]) => `${r(x)} ${r(y)}`).join(' L')} Z`;

  // Something hung below the pole at `t`, `by` pixels down from its middle.
  const below = (t, by) => {
    const [x, y] = at(t);
    const [nx, ny] = under(t);
    return { at: [x, y], c: [x + nx * by, y + ny * by] };
  };
  return {
    pole,
    grip: [0.03, 0.07, 0.11].map((t) => at(t)),
    reel: { ...below(0.17, 24 * s), r: 17 * s },
    // The rings that carry the line, closer together towards the tip.
    rings: [0.36, 0.55, 0.71, 0.84].map((t) => below(t, 9 * s)),
    tip: p2,
    s,
  };
}

/**
 * The line's first stretch, in two parts. The first is what hangs from the rod
 * when the page opens: dropped over the right-hand side, with the hook
 * dangling above the lettering. The second is the rest of the way down to the
 * bottom edge, let out as the page scrolls, arriving straight down at the spot
 * where the first work's piece carries on.
 */
function titleLine(w, h, tip) {
  const ih = w * SPAN * RATIO;
  const lettering = h * MIDDLE - ih / 2;
  const x = w * TITLE_EXIT;
  // Down to just above the lettering, leaving room for the hook below it.
  const rest = Math.max(tip[1] + 60, Math.min(h * 0.44, lettering - 46));
  const hanging = throughPoints([
    tip,
    [tip[0] + (x - tip[0]) * 0.5, tip[1] + (rest - tip[1]) * 0.35],
    [x, rest - 20],
    [x, rest],
  ]);
  const down = throughPoints([
    [x, rest - 20],
    [x, rest],
    [x, (rest + h) / 2],
    [x, h],
  ]);
  // The extra point at the front only sets the direction it carries on in.
  return [hanging, continuing(down).replace(/^C[^C]*C/, 'C')];
}

// Read off the page's own scroll: the line is let out over the first half
// screen of scrolling, and finished by the time the next screen's top edge has
// come halfway up, which is where the first work takes it over.
const REST = 0.2;
const titleProgress = (rect, vh) => REST + (1 - REST) * clamp(-rect.top / (vh * 0.5), 0, 1);
const titleEnds = () => [REST, 1];

/**
 * The opening screen: the hand-lettered word across the whole width, low on
 * the screen, and a rod reaching over it with the line already let down. The
 * image sits inside the <h1>, with "Works" as its alt text, so the page still
 * has its heading for screen readers and search.
 */
export default function WorksTitle() {
  const sectionRef = useRef(null);
  const [frameRef, { w, h }] = useFrameSize();

  const gear = useMemo(() => (w && h ? rod(w, h) : null), [w, h]);
  const parts = useMemo(() => (gear ? titleLine(w, h, gear.tip) : []), [gear, w, h]);

  return (
    <section ref={sectionRef} className="relative h-[100svh] w-full">
      <div ref={frameRef} className="absolute inset-0 overflow-hidden">
        <Link
          href="/"
          className="absolute left-4 top-4 z-10 font-gochi text-base text-charcoal transition-colors hover:text-ocean md:left-8 md:top-6 md:text-lg"
        >
          &larr; home
        </Link>

        {gear && (
          <svg
            className="pointer-events-none absolute inset-0"
            width={w}
            height={h}
            viewBox={`0 0 ${w} ${h}`}
            fill="none"
            aria-hidden="true"
          >
            {/* The reel first, so the pole sits over its seat. */}
            <line
              x1={gear.reel.at[0]}
              y1={gear.reel.at[1]}
              x2={gear.reel.c[0]}
              y2={gear.reel.c[1]}
              stroke={INK}
              strokeWidth={4 * gear.s}
              strokeLinecap="round"
            />
            <circle cx={gear.reel.c[0]} cy={gear.reel.c[1]} r={gear.reel.r} fill={PAPER} stroke={INK} strokeWidth={2.6} />
            <circle cx={gear.reel.c[0]} cy={gear.reel.c[1]} r={gear.reel.r * 0.35} stroke={INK} strokeWidth={2} />
            <path
              d={`M${r(gear.reel.c[0])} ${r(gear.reel.c[1])} l${r(gear.reel.r * 0.95)} ${r(gear.reel.r * 0.6)}`}
              stroke={INK}
              strokeWidth={2.4}
              strokeLinecap="round"
            />
            {/* The line itself, wound off the reel and run through each ring
                out to the tip, where the drawn line takes over. */}
            <path
              d={`M${[gear.reel.c, ...gear.rings.map((g) => g.c), gear.tip]
                .map(([x, y]) => `${r(x)} ${r(y)}`)
                .join(' L')}`}
              stroke={INK}
              strokeWidth={1.2}
              strokeLinejoin="round"
            />
            {gear.rings.map(({ at, c }) => (
              <g key={`${r(at[0])}`}>
                <line x1={at[0]} y1={at[1]} x2={c[0]} y2={c[1]} stroke={INK} strokeWidth={1.6} />
                <circle cx={c[0]} cy={c[1]} r={4.5 * gear.s} fill={PAPER} stroke={INK} strokeWidth={1.8} />
              </g>
            ))}
            <path d={gear.pole} fill={INK} stroke={INK} strokeWidth={1} strokeLinejoin="round" />
            {/* Wraps across the cork grip. */}
            {gear.grip.map(([x, y]) => (
              <circle key={`${r(x)}`} cx={x} cy={y} r={1.7 * gear.s} fill={PAPER} />
            ))}
          </svg>
        )}

        <ScrubbedLine
          sectionRef={sectionRef}
          parts={parts}
          ends={titleEnds}
          progressOf={titleProgress}
          width={w}
          height={h}
        />

        {/* The lettering already runs uphill, so it isn't tilted further. It
            is the first thing on screen, so it loads first. */}
        <h1
          className="absolute -translate-y-1/2"
          style={{ left: `${((1 - SPAN) / 2) * 100}%`, width: `${SPAN * 100}%`, top: `${MIDDLE * 100}%` }}
        >
          <Image
            src="/works.png"
            alt="Works"
            width={3141}
            height={763}
            priority
            sizes="92vw"
            className="h-auto w-full select-none"
            draggable={false}
          />
        </h1>
      </div>
    </section>
  );
}
