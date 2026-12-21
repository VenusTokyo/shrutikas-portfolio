import { useCallback, useState } from 'react';
import WorksTitle from './WorksTitle';
import WorkSection from './WorkSection';
import WorksEnd from './WorksEnd';
import WorkViewer from './WorkViewer';
import SeaBackdrop from './SeaBackdrop';
import { WORKS } from '../../lib/works';

/**
 * The sites I designed and built, as a section of the home page: the title
 * screen with its rod, then each work pinned in turn while the line writes its
 * mark, then the hook left hanging at the end.
 *
 * Pinning needs every ancestor up to the page to leave vertical scrolling to
 * the window — so the page's <main> trims its sideways overflow with
 * overflow-x-clip, not overflow-x-hidden. See index.js.
 */
export default function Works() {
  const [open, setOpen] = useState(null);
  const close = useCallback(() => setOpen(null), []);

  return (
    <section id="works" aria-label="Works">
      <WorksTitle />
      {/* The sea sits behind the works — first in the wrapper, so the sections,
          which come after it, paint over it. The title and end screens are
          left clear: the rod at one end, the fish round the hook at the other. */}
      <div className="relative">
        <SeaBackdrop count={WORKS.length * 5} />
        {WORKS.map((work, i) => (
          <WorkSection key={work.id} work={work} index={i} onOpen={setOpen} />
        ))}
      </div>
      <WorksEnd />
      <WorkViewer work={open} onClose={close} />
    </section>
  );
}
