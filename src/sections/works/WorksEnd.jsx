import { useCallback, useMemo, useRef, useState } from 'react';
import ScrubbedLine from './ScrubbedLine';
import FishSchool from './FishSchool';
import { throughPoints } from '../../lib/workLine';
import { useFrameSize } from '../../hooks/useFrameSize';

// The line comes in from the top edge, as it does on every screen, drifts a
// little and drops to the middle of the screen, where the hook comes to rest
// and the fish gather round it.
const TAIL = [
  [0.5, 0], [0.5, 0.1], [0.47, 0.21], [0.5, 0.32], [0.5, 0.42], [0.5, 0.47],
];

// A plain screen, not a runway: this piece draws while the screen arrives, and
// is finished a little before the screen is fully in view, so the fish have
// swum in by the time it is.
const LINE_DONE = 0.9;
const ends = () => [LINE_DONE];

export default function WorksEnd() {
  const sectionRef = useRef(null);
  const [frameRef, { w, h }] = useFrameSize();

  const parts = useMemo(
    () => (w && h ? [throughPoints(TAIL.map(([x, y]) => [x * w, y * h]))] : []),
    [w, h]
  );

  // Two moments, read off the same scroll: the words come in as the line nears
  // the end, and the fish once the hook has actually reached it. Kept in refs
  // as well as state so a scroll tick only re-renders when one of them flips.
  const [shown, setShown] = useState(false);
  const [arrived, setArrived] = useState(false);
  const shownRef = useRef(false);
  const arrivedRef = useRef(false);
  const onProgress = useCallback((p) => {
    const nextShown = p >= 0.8;
    if (nextShown !== shownRef.current) {
      shownRef.current = nextShown;
      setShown(nextShown);
    }
    const nextArrived = p >= LINE_DONE;
    if (nextArrived !== arrivedRef.current) {
      arrivedRef.current = nextArrived;
      setArrived(nextArrived);
    }
  }, []);

  return (
    <section ref={sectionRef} className="relative h-[100svh] w-full">
      <div ref={frameRef} className="absolute inset-0 overflow-hidden">
        <FishSchool arrived={arrived} width={w} height={h} />
        <ScrubbedLine
          sectionRef={sectionRef}
          parts={parts}
          ends={ends}
          keepHook
          width={w}
          height={h}
          onProgress={onProgress}
        />
        <div
          className="absolute inset-x-0 top-[86%] flex flex-col items-center gap-3 px-6 text-center font-gochi"
          style={{
            opacity: shown ? 1 : 0,
            transform: shown ? 'none' : 'translateY(1rem)',
            transition: 'opacity 500ms ease-out, transform 600ms cubic-bezier(.34,1.45,.5,1)',
          }}
        >
          <p className="-rotate-2 text-2xl text-charcoal md:text-4xl">more on the horizon&hellip;</p>
        </div>
      </div>
    </section>
  );
}
