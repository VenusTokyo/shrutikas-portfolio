import { useEffect, useRef } from 'react';

const INK = '#274270';
const TIP = '#4289cb';
// How much of the remaining distance the pen covers each frame. Below 1 so the
// line trails the scroll a little, which is what makes it read as a string
// being pulled rather than a progress bar.
const FOLLOW = 0.2;

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// Straight-line interpolation through a set of (x, y) breakpoints.
function piecewise(x, xs, ys) {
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
 */
export default function ScrubbedLine({ sectionRef, parts, ends, width, height, onProgress }) {
  const lineRef = useRef(null);
  const probeRef = useRef(null);
  const tipRef = useRef(null);
  // Kept as a share of the whole rather than a length, so a resize — which
  // rebuilds the path at a new size — picks up where the pen already was.
  const drawnRef = useRef(0);
  const endsRef = useRef(ends);
  const progressRef = useRef(onProgress);
  endsRef.current = ends;
  progressRef.current = onProgress;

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
      const showTip = len > 1 && len < total - 1;
      tip.style.opacity = showTip ? '1' : '0';
      if (showTip) {
        const pt = line.getPointAtLength(len);
        tip.setAttribute('cx', pt.x);
        tip.setAttribute('cy', pt.y);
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
      const progress = clamp((vh - rect.top) / rect.height, 0, 1);
      const approach = Math.min(1, vh / rect.height);
      return {
        progress,
        len: piecewise(progress, [0, ...endsRef.current(approach)], [0, ...marks]),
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
  }, [d, sectionRef]);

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
      <circle ref={tipRef} r={5} fill={TIP} style={{ opacity: 0 }} />
    </svg>
  );
}
