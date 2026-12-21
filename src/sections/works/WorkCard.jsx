import { useEffect, useRef } from 'react';

// The recordings scroll the sites quicker than anyone would read them, so the
// card plays them slowed down. Set on the element rather than baked into the
// files, so it is one number to change.
const PREVIEW_SPEED = 0.55;

/**
 * The site itself, playing on a loop, with a word about it underneath. No paper
 * or tape around it: the recording is the thing to look at.
 *
 * The recording only plays while it is on screen. Several of these looping at
 * once, out of sight, would be spending someone's battery on nothing.
 */
export default function WorkCard({ work, shown, onOpen }) {
  const videoRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;
    // Both, because a fresh load resets playbackRate to the default rate.
    video.defaultPlaybackRate = PREVIEW_SPEED;
    video.playbackRate = PREVIEW_SPEED;
    // Left on its poster for anyone who asked for less movement; opening the
    // work still shows the whole thing.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) video.play().catch(() => {});
      else {
        // Wound back as it leaves, so coming back to a work starts the site
        // from its top again, not wherever it was left.
        video.pause();
        video.currentTime = 0;
      }
    });
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  // The card fades out while the frame is still on screen (scrolling back up
  // past where it popped in), so its showing is a fresh start too.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (shown) {
      video.currentTime = 0;
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, [shown]);

  return (
    <article
      // As wide as the column allows, but never so wide that the site plus its
      // description outgrows a short screen: 15rem is left for the text and
      // breathing room, and the rest goes to the 16:10 recording.
      className="w-full md:w-[min(50vw,54rem,calc((100svh-15rem)*1.6))]"
      style={{
        opacity: shown ? 1 : 0,
        transform: shown ? 'none' : 'translateY(1.5rem) scale(0.92)',
        transition:
          'opacity 420ms ease-out, transform 650ms cubic-bezier(.34,1.45,.5,1)',
      }}
    >
      <button
        type="button"
        onClick={() => onOpen(work)}
        aria-label={`Open ${work.name}`}
        tabIndex={shown ? 0 : -1}
        className="group relative block w-full overflow-hidden rounded-lg border border-navy-dark/20 bg-white shadow-[0_14px_36px_rgba(39,66,112,0.18)] transition-transform duration-300 hover:-translate-y-1 focus-visible:-translate-y-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ocean"
      >
        {/* The recordings are 16:10, the shape of the window they were made in,
            so the box is too and nothing gets cropped. */}
        <video
          ref={videoRef}
          src={work.preview.src}
          poster={work.preview.poster}
          muted
          loop
          playsInline
          preload="metadata"
          className="block aspect-[16/10] w-full object-cover object-top"
        />
        <span className="absolute bottom-3 right-3 rounded-full bg-ocean px-3 py-1 font-gochi text-sm text-butter opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 md:text-base">
          open &#8599;
        </span>
      </button>

      <div className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1 font-gochi">
        <h2 className="text-3xl leading-none text-navy-dark md:text-4xl">{work.name}</h2>
        <span className="text-sm text-charcoal md:text-lg">
          {work.kind} &middot; {work.role}
        </span>
      </div>
      <p className="mt-2 font-gochi text-base leading-snug text-navy-dark md:text-xl">
        {work.description}
      </p>
    </article>
  );
}
