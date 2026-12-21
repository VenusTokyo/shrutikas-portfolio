import { useEffect, useRef } from 'react';

// Chrome's light theme on a Mac, near enough: the grey frame the tabs sit in,
// the white of the active tab and toolbar, and the pale omnibox.
const FRAME = '#dfe1e5';
const OMNIBOX = '#f1f3f4';
const ICON = '#5f6368';

// The site's address as Chrome shows it: just the host, no scheme or slash.
const hostOf = (url) => {
  try {
    return new URL(url).host;
  } catch {
    return url;
  }
};

// Toolbar icons, drawn as Chrome's are: thin, round-ended, in its grey.
function ToolbarIcon({ d, label, disabled = false }) {
  return (
    <span
      role="img"
      aria-label={label}
      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${disabled ? 'opacity-40' : ''}`}
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path d={d} stroke={ICON} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

/**
 * The whole site, in a Chrome window like the one on a Mac — the traffic
 * lights, one open tab with the site's name, and the address bar — so it reads
 * as the real site, open in a browser, rather than a picture of one.
 *
 * A site that allows it is shown live, so it can be scrolled and clicked like
 * the real thing. One that doesn't — abekus.ai refuses to be framed — plays its
 * full scroll recording instead. Either way the address bar opens the live
 * site in a new tab.
 *
 * The red light closes it, as it would; so do the tab's ×, Escape, and a click
 * outside the window.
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
    // The page behind keeps still while the window is open — otherwise a scroll
    // inside it that runs out would carry on and draw the line behind it.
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

  const host = hostOf(work.url);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="work-viewer-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 font-sans backdrop-blur-[2px] md:p-8"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full flex-col overflow-hidden bg-white shadow-[0_24px_70px_rgba(0,0,0,0.35),0_0_0_0.5px_rgba(0,0,0,0.25)] md:h-[min(88svh,56rem)] md:max-w-6xl md:rounded-[10px]"
        style={{ animation: 'works-viewer-in 380ms cubic-bezier(.32,.72,.35,1.05) both' }}
      >
        {/* The title bar: traffic lights, then the tab strip. */}
        <div className="flex h-10 shrink-0 items-end gap-3 pl-3.5 pr-2" style={{ backgroundColor: FRAME }}>
          <div className="group flex h-full items-center gap-2">
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="flex h-3 w-3 items-center justify-center rounded-full bg-[#ff5f57] ring-[0.5px] ring-black/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1a73e8]"
            >
              {/* The × only shows on hover, as on a Mac. */}
              <svg width="6" height="6" viewBox="0 0 6 6" aria-hidden="true" className="opacity-0 group-hover:opacity-100">
                <path d="M1 1l4 4M5 1L1 5" stroke="#4d0000" strokeWidth="1.1" strokeLinecap="round" />
              </svg>
            </button>
            <span aria-hidden="true" className="h-3 w-3 rounded-full bg-[#febc2e] ring-[0.5px] ring-black/15" />
            <span aria-hidden="true" className="h-3 w-3 rounded-full bg-[#28c840] ring-[0.5px] ring-black/15" />
          </div>

          <div className="ml-3 flex h-8 min-w-0 max-w-[15rem] flex-1 items-center gap-2 rounded-t-lg bg-white px-3 sm:flex-none sm:basis-60">
            <span
              aria-hidden="true"
              className="flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] bg-ocean text-[9px] font-bold leading-none text-white"
            >
              {work.name[0]}
            </span>
            <h2 id="work-viewer-title" className="min-w-0 flex-1 truncate text-xs text-[#202124]">
              {work.name}
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close tab"
              className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full hover:bg-black/10"
            >
              <svg width="8" height="8" viewBox="0 0 8 8" aria-hidden="true">
                <path d="M1.5 1.5l5 5M6.5 1.5l-5 5" stroke={ICON} strokeWidth="1.2" strokeLinecap="round" />
              </svg>
            </button>
          </div>
          <span aria-hidden="true" className="mb-2 hidden h-6 w-6 items-center justify-center text-lg leading-none text-[#5f6368] sm:flex">
            +
          </span>
        </div>

        {/* The toolbar: back, forward, reload, and the address bar. */}
        <div className="flex h-10 shrink-0 items-center gap-1 border-b border-black/10 bg-white px-2">
          <ToolbarIcon label="Back" disabled d="M10 3L5 8l5 5" />
          <ToolbarIcon label="Forward" disabled d="M6 3l5 5-5 5" />
          <ToolbarIcon label="Reload" d="M13 8a5 5 0 1 1-1.6-3.7M13 2.5V5h-2.5" />
          <a
            href={work.url}
            target="_blank"
            rel="noopener noreferrer"
            title={`Open ${host} in a new tab`}
            className="group mx-1 flex h-7 min-w-0 flex-1 items-center gap-2 rounded-full px-3 text-[13px] text-[#202124] transition-colors hover:bg-[#e8eaed]"
            style={{ backgroundColor: OMNIBOX }}
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true" className="shrink-0">
              <rect x="2.5" y="5.5" width="7" height="5" rx="1" stroke={ICON} strokeWidth="1.2" />
              <path d="M4 5.5V4a2 2 0 0 1 4 0v1.5" stroke={ICON} strokeWidth="1.2" />
            </svg>
            <span className="min-w-0 flex-1 truncate">{host}</span>
            <span className="shrink-0 text-xs text-[#5f6368] opacity-0 transition-opacity group-hover:opacity-100">
              open in new tab &#8599;
            </span>
          </a>
        </div>

        {/* The page itself. The poster sits behind a live frame while it loads,
            so the window never opens onto a blank white box. */}
        <div
          className="min-h-0 flex-1 bg-white bg-cover bg-top"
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
              // Filling the window on a wide screen, as the page would; whole
              // on a phone, where filling would crop away most of it.
              className="h-full w-full bg-white object-contain md:object-cover md:object-top"
            />
          )}
        </div>
      </div>
    </div>
  );
}
