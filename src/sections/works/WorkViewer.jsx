import { useEffect, useRef } from 'react';

const PAPER = '#EEE5BC';

/**
 * The whole site, on a sheet of the same butter paper as the project pages.
 *
 * A site that allows it is shown live, so it can be scrolled and clicked like
 * the real thing. One that doesn't — abekus.ai refuses to be framed — plays its
 * full scroll recording instead. Either way the live link sits in the header.
 *
 * Rendered inline rather than portalled to <body>: the handwriting font is
 * scoped to the app's root element, and a portal would land outside it.
 */
export default function WorkViewer({ work, onClose }) {
  const closeRef = useRef(null);

  useEffect(() => {
    if (!work) return undefined;
    const returnTo = document.activeElement;
    closeRef.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    // The page behind keeps still while the sheet is open — otherwise a scroll
    // inside the sheet that runs out would carry on and draw the line behind it.
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      if (returnTo instanceof HTMLElement) returnTo.focus();
    };
  }, [work, onClose]);

  if (!work) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="work-viewer-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-dark/55 md:p-6"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full flex-col overflow-hidden shadow-[0_18px_45px_rgba(39,66,112,0.35)] md:h-[min(90svh,58rem)] md:max-w-6xl md:rounded-lg"
        style={{ backgroundColor: PAPER, animation: 'works-viewer-in 420ms cubic-bezier(.32,.72,.35,1.1) both' }}
      >
        <header className="flex items-center gap-3 border-b border-navy-dark/15 px-4 py-3 font-gochi md:px-6">
          <h2 id="work-viewer-title" className="text-2xl leading-none text-navy-dark md:text-4xl">
            {work.name}
          </h2>
          <span className="hidden truncate text-sm text-charcoal sm:inline md:text-lg">
            {work.kind} &middot; {work.role}
          </span>
          <a
            href={work.url}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-auto shrink-0 rounded-full bg-ocean px-4 py-1 text-sm text-butter transition-transform hover:-translate-y-0.5 md:text-base"
          >
            visit live site &#8599;
          </a>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-2xl leading-none text-charcoal transition-colors hover:bg-navy-dark/10"
          >
            &times;
          </button>
        </header>

        <div className="min-h-0 flex-1 p-2 md:p-4">
          <div
            className="h-full overflow-hidden rounded-md border border-navy-dark/15 bg-white bg-cover bg-top"
            // The poster sits behind a live frame while it loads, so the sheet
            // never opens onto a blank white box.
            style={{ backgroundImage: `url(${work.preview.poster})` }}
          >
            {work.embeddable ? (
              <iframe
                src={work.url}
                title={`${work.name}, live`}
                className="h-full w-full"
                referrerPolicy="strict-origin-when-cross-origin"
              />
            ) : (
              <video
                src={work.recording}
                poster={work.preview.poster}
                autoPlay
                muted
                loop
                playsInline
                controls
                className="h-full w-full bg-white object-contain"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
