import { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';

// The same hand-drawn sea life as the Experience map, washed out and scaled up
// to sit behind the works as texture. The drawings are small files — the
// stingray is 66px across — so `max` caps each one at roughly two and a half
// times its own size; any bigger and the lines go soft, which faint as they are
// would still read as blur rather than as ink.
const CREATURES = [
  { src: '/Whale.png', iw: 307, ih: 123, vw: 30, max: 620 },
  { src: '/shell1.png', iw: 96, ih: 90, vw: 12, max: 230 },
  { src: '/stingray.png', iw: 66, ih: 60, vw: 10, max: 160 },
  { src: '/Wave1.png', iw: 283, ih: 91, vw: 24, max: 600 },
  { src: '/shell2.png', iw: 86, ih: 78, vw: 11, max: 210 },
];

// A fixed seed, so "random" lands the same way every visit, and the same on the
// server as in the browser — a scatter that changed between the two would
// shuffle everything the moment the page woke up.
function scatter(count, seed = 11) {
  let s = seed;
  const rnd = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
  return Array.from({ length: count }, (_, i) => {
    const c = CREATURES[i % CREATURES.length];
    const scale = 0.85 + rnd() * 0.4;
    return {
      ...c,
      key: `${c.src}-${i}`,
      // One per band down the page, jittered inside it, so they spread out
      // instead of clumping; sides alternate for the same reason.
      top: ((i + 0.15 + rnd() * 0.7) / count) * 100,
      left: i % 2 === 0 ? 1 + rnd() * 34 : 55 + rnd() * 34,
      width: `min(${(c.vw * scale).toFixed(1)}vw, ${Math.round(c.max * scale)}px)`,
      rotate: Math.round(-14 + rnd() * 28),
      flip: rnd() > 0.5,
      opacity: +(0.1 + rnd() * 0.08).toFixed(2),
      // How much it drifts against the scroll: some lag behind, some run a
      // little ahead, which is what gives the water any depth.
      drift: +(-0.12 + rnd() * 0.3).toFixed(2),
      bob: (8 + rnd() * 6).toFixed(1),
      delay: (-rnd() * 10).toFixed(1),
    };
  });
}

/**
 * Faint sea creatures scattered behind the works, drifting at their own pace as
 * the page scrolls. Because they move with the page rather than with the pinned
 * frames, they keep moving while a work is held in place — the one thing on
 * screen that says the scroll is still being felt.
 *
 * Sits behind everything and catches no clicks. `count` grows with the number
 * of works, so the density stays the same as the page gets longer.
 */
export default function SeaBackdrop({ count }) {
  const items = useMemo(() => scatter(count), [count]);
  const refs = useRef([]);
  const boxRef = useRef(null);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setReduced(true);
      return undefined;
    }
    let frame = 0;
    // Each one's offset is measured from where it sits on the page, so it is
    // near its home position whenever it is actually on screen, however far
    // down the page that is.
    const update = () => {
      frame = 0;
      const mid = window.scrollY + window.innerHeight / 2;
      const boxTop = (boxRef.current?.getBoundingClientRect().top ?? 0) + window.scrollY;
      refs.current.forEach((el, i) => {
        if (!el) return;
        // offsetTop ignores the transform being set here, so this is always
        // the untouched home position, not wherever it last drifted to.
        const home = boxTop + el.offsetTop + el.offsetHeight / 2;
        const shift = (mid - home) * items[i].drift;
        el.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`;
      });
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [items]);

  return (
    <div ref={boxRef} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {items.map((it, i) => (
        <div
          key={it.key}
          ref={(el) => {
            refs.current[i] = el;
          }}
          className="absolute will-change-transform"
          style={{ top: `${it.top}%`, left: `${it.left}%`, width: it.width, opacity: it.opacity }}
        >
          {/* The bob is the same gentle float the rest of the site uses. It
              lives on an inner element so it never fights the scroll drift for
              the same transform. */}
          <div
            style={{
              '--r': `${it.rotate}deg`,
              transform: `rotate(${it.rotate}deg)`,
              animation: reduced ? 'none' : `floaty ${it.bob}s ease-in-out ${it.delay}s infinite`,
            }}
          >
            <Image
              src={it.src}
              alt=""
              width={it.iw}
              height={it.ih}
              sizes={`${it.vw}vw`}
              className="h-auto w-full select-none"
              style={it.flip ? { transform: 'scaleX(-1)' } : undefined}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
