import { useCallback, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import ScrubbedLine from './ScrubbedLine';
import { throughPoints } from '../../lib/workLine';
import { useFrameSize } from '../../hooks/useFrameSize';

// The line comes in from the top edge, as it does on every screen, and ties
// itself off in a small loop — the end of the string, for now.
const TAIL = [
  [0.5, 0], [0.5, 0.1], [0.45, 0.2], [0.47, 0.3], [0.53, 0.36], [0.56, 0.32],
  [0.52, 0.28], [0.49, 0.33], [0.51, 0.4],
];

// A plain screen, not a runway: this piece draws while the screen arrives.
const ends = () => [1];

export default function WorksEnd() {
  const sectionRef = useRef(null);
  const [frameRef, { w, h }] = useFrameSize();

  const parts = useMemo(
    () => (w && h ? [throughPoints(TAIL.map(([x, y]) => [x * w, y * h]))] : []),
    [w, h]
  );

  const [shown, setShown] = useState(false);
  const shownRef = useRef(false);
  const onProgress = useCallback((p) => {
    const next = p >= 0.8;
    if (next !== shownRef.current) {
      shownRef.current = next;
      setShown(next);
    }
  }, []);

  return (
    <section ref={sectionRef} className="relative h-[100svh] w-full">
      <div ref={frameRef} className="absolute inset-0 overflow-hidden">
        <ScrubbedLine
          sectionRef={sectionRef}
          parts={parts}
          ends={ends}
          width={w}
          height={h}
          onProgress={onProgress}
        />
        <div
          className="absolute inset-x-0 top-[48%] flex flex-col items-center gap-3 px-6 text-center font-gochi"
          style={{
            opacity: shown ? 1 : 0,
            transform: shown ? 'none' : 'translateY(1rem)',
            transition: 'opacity 500ms ease-out, transform 600ms cubic-bezier(.34,1.45,.5,1)',
          }}
        >
          <p className="-rotate-2 text-2xl text-charcoal md:text-4xl">more on the horizon&hellip;</p>
          <Link
            href="/"
            className="text-lg text-ocean transition-transform hover:-translate-x-1 md:text-xl"
          >
            &larr; back to Shrutika&apos;s world
          </Link>
        </div>
      </div>
    </section>
  );
}
