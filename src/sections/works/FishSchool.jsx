import { useEffect, useMemo, useRef } from 'react';
import Image from 'next/image';

// Each kind of fish at the size it would be next to the others: the angelfish
// and the betta are the big ones, the little fish are tiny, the sardines long
// and slim. Widths are on a wide screen (`vw`, a share of the screen's width),
// held to `min`/`max` pixels so a phone can still see the small ones and a big
// monitor doesn't blow them up. `faces` is the way the drawing points, and
// `speed` is its cruising pace in pixels a second: small fish dart, big ones
// cruise.
const KINDS = {
  1: { iw: 637, ih: 125, faces: -1, vw: 8, min: 56, max: 130, speed: 70 }, // sardine
  2: { iw: 444, ih: 314, faces: 1, vw: 10.5, min: 70, max: 170, speed: 30 }, // angelfish
  3: { iw: 617, ih: 318, faces: -1, vw: 9.5, min: 64, max: 150, speed: 36 }, // betta
  4: { iw: 537, ih: 220, faces: -1, vw: 5, min: 38, max: 82, speed: 50 }, // clownfish
  5: { iw: 429, ih: 376, faces: 1, vw: 6, min: 44, max: 96, speed: 24 }, // anglerfish
  6: { iw: 287, ih: 240, faces: -1, vw: 4.2, min: 32, max: 68, speed: 18 }, // pufferfish
  7: { iw: 412, ih: 269, faces: 1, vw: 7, min: 50, max: 112, speed: 40 }, // butterflyfish
  8: { iw: 322, ih: 206, faces: 1, vw: 3.4, min: 26, max: 56, speed: 62 }, // little fish
};

// The school: a fixed twelve, some kinds in pairs or small groups as fish go.
// `y` is the depth it likes to keep, as a share of the end screen's height —
// spread so they don't all swim in one band, and clear of the words at the
// bottom. `x` is where it first swims to, and `s` nudges its size so no two
// of a kind match.
const FISH = [
  { n: 2, x: 0.34, y: 0.4, s: 1 },
  { n: 7, x: 0.42, y: 0.27, s: 1 },
  { n: 8, x: 0.27, y: 0.6, s: 1 },
  { n: 8, x: 0.31, y: 0.65, s: 0.85 },
  { n: 8, x: 0.45, y: 0.7, s: 1.1 },
  { n: 5, x: 0.36, y: 0.74, s: 1 },
  { n: 3, x: 0.64, y: 0.33, s: 1 },
  { n: 1, x: 0.7, y: 0.5, s: 1 },
  { n: 1, x: 0.77, y: 0.55, s: 0.8 },
  { n: 4, x: 0.58, y: 0.62, s: 1 },
  { n: 4, x: 0.66, y: 0.71, s: 0.85 },
  { n: 6, x: 0.6, y: 0.77, s: 1 },
];

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// A fixed seed, so the school's little quirks — who turns early, who is a bit
// quicker — are the same every visit and the same on the server.
function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

const widthOf = (k, s, w) => clamp(k.vw * s * (w / 100), k.min * s, k.max * s);

/**
 * The school round the hook at the end of the Works line: a fixed set of fish
 * that roam the screen for as long as it is in view.
 *
 * They wait out of sight beyond the edges until the hook has `arrived`, then
 * swim in head first from the side behind them. From there each one cruises
 * forward, rises and dips a little about the depth it likes, and turns around
 * — slowing, flipping to face the other way and picking up again — when it
 * nears an edge, or now and then just because. Nothing fades or vanishes: the
 * same fish are always there.
 *
 * Moved straight on the DOM from an animation frame rather than through React
 * state, which would re-render the school sixty times a second. The loop only
 * runs while the screen is in view. For anyone who has asked for less motion
 * the fish are simply placed, still.
 */
export default function FishSchool({ arrived, width, height }) {
  const bodies = useRef([]);
  const flips = useRef([]);
  const boxRef = useRef(null);
  const arrivedRef = useRef(arrived);
  arrivedRef.current = arrived;

  // Each fish's swimming character, fixed for the life of the page.
  const traits = useMemo(() => {
    const rnd = seeded(29);
    return FISH.map(() => ({
      pace: 0.8 + rnd() * 0.45, // some of a kind are quicker than others
      bob: 0.5 + rnd() * 0.9, // how fast it rises and dips
      phase: rnd() * Math.PI * 2,
      restless: 6 + rnd() * 10, // seconds, roughly, between turning for no reason
    }));
  }, []);

  useEffect(() => {
    const w = width;
    const h = height;
    if (!w || !h) return undefined;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const rnd = seeded(7);

    const fish = FISH.map((f, i) => {
      const k = KINDS[f.n];
      const fw = widthOf(k, f.s, w);
      const fh = (fw * k.ih) / k.iw;
      const dir = k.faces; // first swims the way it is drawn
      return {
        k,
        fw,
        fh,
        t: traits[i],
        home: f.y * h,
        target: f.x * w,
        // Out of sight behind itself, waiting.
        x: dir > 0 ? -fw : w + fw,
        y: f.y * h,
        dir,
        vx: 0,
        facing: dir,
        nextTurn: traits[i].restless * (0.5 + rnd()),
        entered: false,
      };
    });

    const place = (f, i) => {
      const el = bodies.current[i];
      if (!el) return;
      el.style.transform = `translate3d(${(f.x - f.fw / 2).toFixed(1)}px, ${(f.y - f.fh / 2).toFixed(1)}px, 0)`;
      const flip = flips.current[i];
      if (flip) flip.style.transform = `scaleX(${f.facing === f.k.faces ? 1 : -1})`;
    };

    if (reduced) {
      fish.forEach((f, i) => {
        f.x = f.target;
        place(f, i);
      });
      return undefined;
    }

    // Keep out of the very edges, so a fish turns with its nose still on screen.
    const margin = (f) => f.fw * 0.6 + 8;
    let last = 0;
    let clock = 0;
    let frame = 0;
    let visible = false;

    const step = (now) => {
      frame = 0;
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 0);
      last = now;
      clock += dt;

      fish.forEach((f, i) => {
        if (!arrivedRef.current && !f.entered) {
          place(f, i);
          return;
        }
        const cruise = f.k.speed * f.t.pace;
        if (!f.entered) {
          // Swimming in: straight for its first spot, easing off as it gets there.
          const gap = f.target - f.x;
          f.x += gap * Math.min(1, dt * 1.4) + f.dir * cruise * 0.3 * dt;
          f.vx = f.dir * cruise;
          f.facing = f.dir;
          if (Math.abs(gap) < 12) f.entered = true;
        } else {
          // Turning: near the edge it is heading for, or when it feels like it.
          f.nextTurn -= dt;
          const lo = margin(f);
          const hi = w - margin(f);
          if ((f.dir > 0 && f.x > hi) || (f.dir < 0 && f.x < lo) || f.nextTurn <= 0) {
            f.dir = -f.dir;
            f.nextTurn = f.t.restless * (0.6 + rnd() * 0.8);
          }
          // Eases round rather than reversing on the spot: slows, comes about,
          // and only shows its other side once it is actually going that way.
          f.vx += (f.dir * cruise - f.vx) * Math.min(1, dt * 1.2);
          f.x += f.vx * dt;
          if (Math.abs(f.vx) > cruise * 0.15) f.facing = Math.sign(f.vx);
        }
        // Up and down about its depth, never too far.
        f.y = f.home + Math.sin(clock * f.t.bob + f.t.phase) * Math.min(26, h * 0.035);
        place(f, i);
      });

      if (visible) frame = requestAnimationFrame(step);
    };

    const start = () => {
      if (!frame) {
        last = 0;
        frame = requestAnimationFrame(step);
      }
    };

    const box = boxRef.current;
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
    });
    if (box) observer.observe(box);
    fish.forEach(place);

    return () => {
      observer.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [width, height, traits]);

  return (
    <div ref={boxRef} aria-hidden="true" className="pointer-events-none absolute inset-0">
      {width > 0 &&
        FISH.map((f, i) => {
          const k = KINDS[f.n];
          const fw = widthOf(k, f.s, width);
          return (
            <div
              // eslint-disable-next-line react/no-array-index-key -- a fixed list; some fish repeat
              key={i}
              ref={(el) => {
                bodies.current[i] = el;
              }}
              className="absolute left-0 top-0 will-change-transform"
              style={{ width: fw, transform: 'translate3d(-200vw, 0, 0)' }}
            >
              {/* The turn: a quick squeeze through edge-on rather than a snap. */}
              <div
                ref={(el) => {
                  flips.current[i] = el;
                }}
                style={{ transition: 'transform 380ms ease-in-out' }}
              >
                <Image
                  src={`/fish/fish-${f.n}.png`}
                  alt=""
                  width={k.iw}
                  height={k.ih}
                  sizes={`${Math.round(fw)}px`}
                  className="h-auto w-full select-none"
                  draggable={false}
                />
              </div>
            </div>
          );
        })}
    </div>
  );
}
