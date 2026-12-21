import { useEffect, useRef } from 'react';

const INK = '#274270';
// How much of the remaining distance the pen covers each frame. Below 1 so the
// line trails the scroll a little, which is what makes it read as a string
// being pulled rather than a progress bar.
const FOLLOW = 0.2;

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// Straight-line interpolation through a set of (x, y) breakpoints, held at the
// first value before the first breakpoint.
function piecewise(x, xs, ys) {
  if (x <= xs[0]) return ys[0];
  for (let i = 1; i < xs.length; i++) {
    if (x <= xs[i]) {
      const span = xs[i] - xs[i - 1] || 1;
      return ys[i - 1] + ((ys[i] - ys[i - 1]) * (x - xs[i - 1])) / span;
    }
  }
  return ys[ys.length - 1];
}

/**
 * A piece of the line whose drawn length is driven by scrolling.
 *
 * `sectionRef` is the scroll runway: progress runs from 0, the moment its top
 * edge comes up over the bottom of the screen, to 1, once it has scrolled
 * through. `ends(approach)` says where along that progress each of `parts` is
 * finished, where `approach` is the share of the runway spent arriving — so a
 * piece can be drawn on the way in, another while the section is pinned, and so
 * on. Drawing is done straight on the DOM from an animation frame, not through
 * React state: it changes every frame, and re-rendering the section that often
 * would be wasted work.
 *
 * `onProgress` hears the raw progress, so the section can bring things in at a
 * point of its choosing.
 *
 * The pen is a fishing hook hanging off the end of the line, so the line reads
 * as being let down the page. Optional:
 * - `start(approach)`: the progress at which drawing begins, for a piece that
 *   should wait until the one above it has finished.
 * - `progressOf(rect, vh)`: a different way to read progress from the runway's
 *   position, for a screen that is not a runway (the title, at the very top).
 * - `keepHook`: leave the hook showing once the piece is fully drawn, for the
 *   very end of the line, where there is nothing further for it to go on to.
 */
const defaultProgress = (rect, vh) => clamp((vh - rect.top) / rect.height, 0, 1);
const startAtZero = () => 0;

// A plain J hook with an eye, hanging from the point (0, 0) where it is tied on.
// It always hangs straight down, whichever way the line is travelling, as a
// weighted hook would.
const HOOK = 'M0 2.5 L0 17 C0 26 -11 26 -11 17 L-11 12 M-11 12 L-7.2 15.6';

export default function ScrubbedLine({
  sectionRef,
  parts,
  ends,
  width,
  height,
  onProgress,
  start = startAtZero,
  progressOf = defaultProgress,
  keepHook = false,
}) {
  const lineRef = useRef(null);
  const probeRef = useRef(null);
  const tipRef = useRef(null);
  // Kept as a share of the whole rather than a length, so a resize — which
  // rebuilds the path at a new size — picks up where the pen already was.
  const drawnRef = useRef(0);
  const endsRef = useRef(ends);
  const progressRef = useRef(onProgress);
  const startRef = useRef(start);
  const progressOfRef = useRef(progressOf);
  endsRef.current = ends;
  progressRef.current = onProgress;
  startRef.current = start;
  progressOfRef.current = progressOf;

  const d = parts.join(' ');

  useEffect(() => {
    const line = lineRef.current;
    const probe = probeRef.current;
    const tip = tipRef.current;
    const section = sectionRef.current;
    if (!line || !probe || !section || !parts.length) return undefined;

    // Where each part ends, as a length along the whole line.
    const marks = [];
    let acc = '';
    parts.forEach((p, i) => {
      acc += (i ? ' ' : '') + p;
      probe.setAttribute('d', acc);
      marks.push(probe.getTotalLength());
    });
    const total = marks[marks.length - 1];

    const paint = (len) => {
      line.style.strokeDasharray = `${len} ${total + 1}`;
      const showTip = len > 1 && (keepHook || len < total - 1);
      tip.style.opacity = showTip ? '1' : '0';
      if (showTip) {
        const pt = line.getPointAtLength(Math.min(len, total));
        tip.setAttribute('transform', `translate(${pt.x} ${pt.y})`);
      }
    };

    // Someone who asked for less movement gets the finished drawing.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      drawnRef.current = 1;
      paint(total);
      progressRef.current?.(1);
      return undefined;
    }

    const target = () => {
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight;
      const progress = progressOfRef.current(rect, vh);
      const approach = Math.min(1, vh / rect.height);
      return {
        progress,
        len: piecewise(
          progress,
          [startRef.current(approach), ...endsRef.current(approach)],
          [0, ...marks]
        ),
      };
    };

    let cur = drawnRef.current * total;
    let frame = 0;
    const tick = () => {
      frame = 0;
      const { progress, len } = target();
      progressRef.current?.(progress);
      cur += (len - cur) * FOLLOW;
      if (Math.abs(len - cur) < 0.5) cur = len;
      drawnRef.current = cur / total;
      paint(cur);
      if (cur !== len) frame = requestAnimationFrame(tick);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };

    paint(cur);
    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (frame) cancelAnimationFrame(frame);
    };
    // `d` stands for `parts`: the effect rebuilds whenever the geometry does.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [d, sectionRef, keepHook]);

  if (!width || !height) return null;

  return (
    <svg
      className="pointer-events-none absolute inset-0"
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      fill="none"
      aria-hidden="true"
    >
      {/* Only ever measured, never seen. Both fill and stroke are switched off
          on purpose: a path's fill defaults to black, and this one traces loops
          that the browser would otherwise fill in as solid shapes. */}
      <path ref={probeRef} fill="none" stroke="none" />
      <path
        ref={lineRef}
        d={d}
        fill="none"
        stroke={INK}
        strokeWidth={2.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ strokeDasharray: `0 ${1e6}` }}
      />
      <g ref={tipRef} style={{ opacity: 0 }}>
        <circle cx={0} cy={0} r={2.6} stroke={INK} strokeWidth={1.8} />
        <path
          d={HOOK}
          stroke={INK}
          strokeWidth={2.3}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}
