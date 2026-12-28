import { useRef, useState } from 'react';
import Image from 'next/image';

/* The pieces a tutorial is written with. See src/posts/hair-clip.jsx for all of
   them in use; <Steps> has a file of its own. */

const SHAPES = { wide: 'aspect-[3/2]', square: 'aspect-square', tall: 'aspect-[4/5]' };

/**
 * One photo or short video. Import a photo at the top of the post and hand it
 * over as `src`; a video is a path under /public, as `video`. With neither, it
 * holds the space and says what still needs shooting (`todo`).
 *
 * Photos keep their own proportions unless `crop` asks for `shape`.
 */
export function Photo({ src, video, alt = '', caption, todo, shape = 'wide', crop = false, priority, sizes = '(max-width: 1000px) 92vw, 870px' }) {
  let media;
  if (video) {
    media = <video src={video} aria-label={alt} controls muted loop playsInline preload="metadata" className="w-full rounded-md" />;
  } else if (src && crop) {
    media = (
      <div className={`relative overflow-hidden rounded-md ${SHAPES[shape]}`}>
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />
      </div>
    );
  } else if (src) {
    media = <Image src={src} alt={alt} sizes={sizes} priority={priority} className="h-auto w-full rounded-md" />;
  } else {
    media = (
      <div className={`grid place-content-center rounded-md border-2 border-dashed border-[#8fb8de] bg-[#dfeaf5] p-5 text-center font-gochi text-[21px] leading-tight text-navy-dark ${SHAPES[shape]}`}>
        <span className="block text-[17px] text-[#2f6ea9]">Photo to take</span>
        <span className="max-w-[17em]">{todo}</span>
      </div>
    );
  }
  return (
    <figure>
      {media}
      {caption && <figcaption className="mt-2.5 font-gochi text-xl leading-snug text-charcoal">{caption}</figcaption>}
    </figure>
  );
}

const SHADOW = 'drop-shadow-[0_6px_10px_rgba(30,42,56,0.28)]';

/** A thing cut out of its photo, sitting straight on the page. */
export function Cutout({ src, alt, caption, sizes, className = 'aspect-[4/5]' }) {
  return (
    <figure>
      <div className={`relative ${className}`}>
        <Image src={src} alt={alt} fill sizes={sizes} className={`object-contain ${SHADOW}`} />
      </div>
      {caption && <figcaption className="mt-3 text-center font-gochi text-xl leading-snug">{caption}</figcaption>}
    </figure>
  );
}

/**
 * A silent looping clip with a see-through background: an animated WebP, which
 * plays by itself like a GIF at a tenth of the size. `still` is shown instead to
 * anyone who has asked their device for less motion.
 */
export function Loop({ src, still, w, h, alt, caption, priority, className = '' }) {
  return (
    <figure>
      <picture>
        <source media="(prefers-reduced-motion: reduce)" srcSet={still} />
        {/* next/image would flatten the animation. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} width={w} height={h} loading={priority ? 'eager' : 'lazy'} className={`mx-auto h-auto max-w-full ${SHADOW} ${className}`} />
      </picture>
      {caption && <figcaption className="mt-3 text-center font-gochi text-xl leading-snug text-charcoal">{caption}</figcaption>}
    </figure>
  );
}

/** A silent video that plays when tapped, and only downloads then. */
export function Video({ src, poster, w, h, label, caption }) {
  return (
    <figure className="max-w-[640px]">
      <video src={src} poster={poster} width={w} height={h} aria-label={label} controls muted playsInline preload="none" className="h-auto w-full rounded-md bg-ink" />
      {caption && <figcaption className="mt-3 text-center font-gochi text-xl leading-snug text-charcoal">{caption}</figcaption>}
    </figure>
  );
}

/** Two photos next to each other: before and after, front and back. */
export function Pair({ children }) {
  return <div className="grid grid-cols-2 gap-4 md:gap-5">{children}</div>;
}

/** Words on the left with a tall photo beside them. */
export function Beside({ photo, children }) {
  return (
    <div className="grid items-start gap-7 md:grid-cols-[1fr_minmax(0,340px)] md:gap-10">
      <div className="min-w-0 space-y-4">{children}</div>
      {photo}
    </div>
  );
}

/** The mistake you made, so whoever is following along can skip it. */
export function Oops({ title = 'Where I messed up', children }) {
  return (
    <aside className="max-w-[38em] -rotate-[0.6deg] rounded-[3px] rounded-br-[30px] bg-butter px-6 py-5">
      <h3 className="mb-1.5 font-gochi text-[27px] leading-tight">{title}</h3>
      {children}
    </aside>
  );
}

export function Code({ children }) {
  const codeRef = useRef(null);
  const [label, setLabel] = useState('Copy');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(codeRef.current.textContent);
      setLabel('Copied');
    } catch {
      setLabel("Couldn't copy");
    }
    setTimeout(() => setLabel('Copy'), 1600);
  };
  return (
    <div className="relative rounded-md bg-navy-dark text-[#f6f1d9]">
      <button
        type="button"
        onClick={copy}
        className="absolute right-2.5 top-2.5 min-h-[44px] rounded-md bg-butter px-4 font-gochi text-xl leading-none text-navy-dark focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-ocean"
      >
        <span aria-live="polite">{label}</span>
      </button>
      {/* Clear of the button on a phone, where the first line runs under it. */}
      <pre tabIndex={0} className="overflow-x-auto px-6 pb-6 pt-16 font-mono text-[15px] leading-relaxed md:pt-6 md:text-base">
        <code ref={codeRef}>{children.trim()}</code>
      </pre>
    </div>
  );
}

/** What to gather first, with boxes to tick off. An item is text, or { name, href, more } to link its name to a shop. */
export function Parts({ items, photo }) {
  return (
    <section className="bg-ocean text-white">
      <div className="mx-auto grid max-w-[1160px] items-center gap-8 px-6 py-16 md:grid-cols-[1.4fr_1fr] md:gap-14">
        <div>
          <h2 className="mb-4 font-gochi text-[46px] leading-none text-butter">What you&apos;ll need</h2>
          <ul className="space-y-2.5 md:space-y-0">
            {items.map((item) => (
              <li key={item.name ?? item}>
                <label className="flex min-h-[44px] cursor-pointer items-center gap-3.5 font-gochi text-2xl leading-tight">
                  <input
                    type="checkbox"
                    className="h-6 w-6 shrink-0 cursor-pointer accent-butter focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-butter"
                  />
                  {item.href ? (
                    <span>
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noreferrer"
                        className="underline decoration-butter decoration-2 underline-offset-4 hover:text-butter focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-butter"
                      >
                        {item.name}
                      </a>
                      {item.more}
                    </span>
                  ) : (
                    item
                  )}
                </label>
              </li>
            ))}
          </ul>
        </div>
        {photo}
      </div>
    </section>
  );
}

/** A one or two sentence answer to "what's that?", for whoever needs it. */
export function WhatIs({ term, children }) {
  return (
    <aside className="max-w-[38em] rounded-md bg-[#dfeaf5] px-5 py-4">
      <h3 className="font-gochi text-2xl leading-tight">{term}</h3>
      <p>{children}</p>
    </aside>
  );
}

/** Things to do in order, inside a step. */
export function Todo({ children }) {
  return <ol className="max-w-[38em] list-decimal space-y-2 pl-6 marker:font-gochi marker:text-xl marker:text-[#2f6ea9]">{children}</ol>;
}

/** A picture of the computer's screen, edged so a white window shows on the page. */
export function Screenshot({ src, alt, caption, className = 'max-w-[640px]' }) {
  return (
    <figure className={className}>
      <Image src={src} alt={alt} sizes="(max-width: 700px) 84vw, 640px" className="h-auto w-full rounded-md border border-[#b9cfe4]" />
      {caption && <figcaption className="mt-2.5 font-gochi text-xl leading-snug text-charcoal">{caption}</figcaption>}
    </figure>
  );
}

/** A link to someone else's site, inside a sentence. */
export function Out({ href, children }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="font-bold text-[#2f6ea9] underline underline-offset-4 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-ocean"
    >
      {children}
    </a>
  );
}

/** Folded away until someone needs it. */
export function More({ title, children }) {
  return (
    <details className="group max-w-[870px] rounded-md border-2 border-ocean/40 bg-white open:pb-5">
      <summary className="cursor-pointer rounded-md px-5 py-3.5 font-gochi text-2xl leading-tight focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-ocean">
        {title}
      </summary>
      <div className="space-y-5 px-5 pt-1">{children}</div>
    </details>
  );
}

export function Download({ href, children }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="inline-block rounded-full bg-ocean px-6 py-3 font-gochi text-[23px] leading-none text-white transition-transform hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-4 focus-visible:outline-ocean"
    >
      {children}
    </a>
  );
}
