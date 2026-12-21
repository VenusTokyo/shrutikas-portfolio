import { useCallback, useMemo, useRef, useState } from 'react';
import ScrubbedLine from './ScrubbedLine';
import WorkCard from './WorkCard';
import { workLineParts, TITLE_EXIT } from '../../lib/workLine';
import { useFrameSize } from '../../hooks/useFrameSize';
import { useIsMobile } from '../../hooks/useIsMobile';

// How tall each work's scroll runway is. One screen of it is spent arriving and
// the rest is spent pinned, writing the mark — so this is what decides how much
// scrolling a mark takes to draw.
const RUNWAY = 'h-[260svh]';
// Where along the runway's progress the mark is finished and the line starts
// for the bottom edge. The last stretch after it draws the way out, so the line
// is already leading off the screen by the time the section unpins.
const MARK_DONE = 0.88;
// The card arrives a little before the section pins, so it is already settling
// in while the line comes down to meet it.
const CARD_AT = 0.22;

// The mark's share of the width on a wide screen; the site gets the rest. The
// site is what people came to see, so it takes the larger side.
const MARK_COL = 0.42;

const ends = (approach) => [approach, MARK_DONE, 1];
// The first work waits for the title's line to reach the bottom of the title
// screen — halfway through its approach — so only one hook is ever on its way
// down. The others start drawing as soon as they come up the screen.
const afterTitle = (approach) => approach * 0.5;

/**
 * One work: a runway with a sticky, one-screen frame inside it. As the frame
 * pins, scrolling stops moving the page and starts drawing the line through the
 * work's mark instead; once the mark is written the frame lets go and the next
 * one comes up behind it.
 *
 * Mark and site trade sides from one work to the next. On a phone there is no
 * room for two columns, so the mark sits above the site instead.
 */
export default function WorkSection({ work, index, onOpen }) {
  const sectionRef = useRef(null);
  const [frameRef, { w, h }] = useFrameSize();
  const isMobile = useIsMobile();
  // The line arrives at the first work from the rod tip, on the right, so the
  // first mark goes on the right to meet it; after that they alternate.
  const markLeft = index % 2 === 1;

  const box = useMemo(() => {
    if (!w || !h) return null;
    if (isMobile) {
      const bw = w * 0.6;
      return { x: (w - bw) / 2, y: h * 0.07, w: bw, h: h * 0.25 };
    }
    const col = w * MARK_COL;
    const bw = Math.min(col * 0.72, 440);
    const bh = Math.min(h * 0.52, 380);
    const cx = markLeft ? col / 2 : w - col / 2;
    return { x: cx - bw / 2, y: (h - bh) / 2, w: bw, h: bh };
  }, [w, h, isMobile, markLeft]);

  const parts = useMemo(
    // The gutter sits inside the card's side padding (4.5vw), so the line runs
    // down the margin beside the site rather than through it.
    () => (box ? workLineParts({
            w,
            h,
            mark: work.mark,
            box,
            gutter: isMobile ? w * 0.03 : 0,
            // The first work picks the line up where the title screen left it.
            enterX: index === 0 ? w * TITLE_EXIT : w / 2,
          }) : []),
    [box, w, h, work.mark, isMobile, index]
  );

  // Only re-renders when the card crosses its threshold, not on every frame.
  const [shown, setShown] = useState(false);
  const shownRef = useRef(false);
  const onProgress = useCallback((p) => {
    const next = p >= CARD_AT;
    if (next !== shownRef.current) {
      shownRef.current = next;
      setShown(next);
    }
  }, []);

  // Card goes in the column the mark is not in; below the mark on a phone.
  const cardPlace = isMobile
    ? 'inset-x-0 top-[37%] justify-center px-[4.5vw]'
    : `inset-y-0 w-[58%] items-center justify-center px-[3vw] ${markLeft ? 'right-0' : 'left-0'}`;

  return (
    <section ref={sectionRef} id={work.id} className={`relative ${RUNWAY}`}>
      <div ref={frameRef} className="sticky top-0 h-[100svh] w-full overflow-hidden">
        <ScrubbedLine
          sectionRef={sectionRef}
          parts={parts}
          ends={ends}
          start={index === 0 ? afterTitle : undefined}
          width={w}
          height={h}
          onProgress={onProgress}
        />
        <div className={`absolute flex ${cardPlace}`}>
          <WorkCard work={work} shown={shown} onOpen={onOpen} />
        </div>
      </div>
    </section>
  );
}
