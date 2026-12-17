import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { throughPoints } from '../../lib/workLine';
import { useFrameSize } from '../../hooks/useFrameSize';

// The line's first stretch: a curl under the title, then down to the middle of
// the bottom edge, where the first work's piece picks it up. The last two
// points sit on the middle line so it arrives heading straight down, the way
// the next piece sets off. In shares of the
// frame, so it lands in the same place on any screen.
const CURL = [
  [0.3, 0.66], [0.42, 0.7], [0.58, 0.69], [0.68, 0.655], [0.71, 0.675],
  [0.66, 0.72], [0.56, 0.77], [0.5, 0.88], [0.5, 1],
];

/**
 * The opening screen: just the word, hand-lettered and very large. The image
 * sits inside the <h1>, with "Works" as its alt text, so the page still has its
 * heading for screen readers and search.
 *
 * The line here draws itself once, on arrival, rather than with the scroll:
 * there is nothing above it to scroll through, and it is the thing that says
 * "keep going down".
 */
export default function WorksTitle() {
  const [frameRef, { w, h }] = useFrameSize();
  const [drawn, setDrawn] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    setReduced(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    // Two frames, so the undrawn state is painted before the transition starts.
    let inner = 0;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => setDrawn(true));
    });
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
    };
  }, []);

  const d = useMemo(
    () => (w && h ? throughPoints(CURL.map(([x, y]) => [x * w, y * h])) : ''),
    [w, h]
  );

  return (
    <section ref={frameRef} className="relative h-[100svh] w-full overflow-hidden">
      <Link
        href="/"
        className="absolute left-4 top-4 z-10 font-gochi text-base text-charcoal transition-colors hover:text-ocean md:left-8 md:top-6 md:text-lg"
      >
        &larr; back to Shrutika&apos;s world
      </Link>

      {d && (
        <svg
          className="pointer-events-none absolute inset-0"
          width={w}
          height={h}
          viewBox={`0 0 ${w} ${h}`}
          fill="none"
          aria-hidden="true"
        >
          {/* pathLength=1 lets the dash be written as a share of the line
              rather than a length that changes with the screen. */}
          <path
            d={d}
            pathLength={1}
            fill="none"
            stroke="#274270"
            strokeWidth={2.8}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="1 1"
            style={{
              strokeDashoffset: drawn ? 0 : 1,
              transition: reduced ? 'none' : 'stroke-dashoffset 1600ms cubic-bezier(.33,.1,.25,1) 300ms',
            }}
          />
        </svg>
      )}

      <div className="absolute inset-x-0 top-[22%] flex flex-col items-center md:top-[16%]">
        {/* The lettering already runs uphill, so it isn't tilted further. It
            is the first thing on screen, so it loads first. */}
        <h1 className="w-[94vw] max-w-[62rem] md:w-[80vw]">
          <Image
            src="/works.png"
            alt="Works"
            width={3141}
            height={763}
            priority
            sizes="(min-width: 768px) min(80vw, 62rem), 94vw"
            className="h-auto w-full select-none"
            draggable={false}
          />
        </h1>
        <p className="mt-3 font-gochi text-lg text-navy-dark md:text-2xl">
          sites I designed and built
        </p>
      </div>

      <p
        aria-hidden="true"
        className="absolute bottom-[4%] left-[58%] font-gochi text-sm text-charcoal md:text-base"
        style={{ animation: reduced ? 'none' : 'works-bob 1.6s ease-in-out infinite' }}
      >
        scroll &darr;
      </p>
    </section>
  );
}
