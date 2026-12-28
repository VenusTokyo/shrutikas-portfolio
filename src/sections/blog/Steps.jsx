import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

/** One numbered step. The number comes from its place in the list. */
/** `skip` says in small brackets who can pass over this step; `id` lets a link jump to it. */
export function Step({ id, title, skip, children }) {
  return (
    <li id={id} className="relative scroll-mt-6 pb-20 [counter-increment:step] md:pb-[88px]">
      <span
        data-bead
        aria-hidden="true"
        className="absolute -left-[62px] -top-0.5 grid h-11 w-11 place-items-center rounded-full bg-butter font-gochi text-[26px] leading-none before:content-[counter(step)] md:-left-[86px] md:-top-2 md:h-[60px] md:w-[60px] md:text-[34px]"
      />
      <h2 className="mb-3.5 font-gochi text-[34px] leading-[1.05] [text-wrap:balance] md:text-[42px]">
        {title}
        {skip && <span className="text-[21px] leading-tight text-[#2f6ea9] md:text-2xl"> ({skip})</span>}
      </h2>
      <div className="space-y-7 [&_p]:max-w-[38em]">{children}</div>
    </li>
  );
}

/**
 * The steps, on a wire that runs down the margin from number to number and
 * fills in as you read. It ends in an LED beside `finish`, which lights when
 * the wire reaches it.
 */
export default function Steps({ finish, finishTitle = "And it's done", children }) {
  const listRef = useRef(null);
  const railRef = useRef(null);
  const ghostRef = useRef(null);
  const liveRef = useRef(null);
  const [lit, setLit] = useState(false);

  useEffect(() => {
    const list = listRef.current;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;

    const fill = () => {
      frame = 0;
      if (!liveRef.current) return; // already leaving the page
      const r = list.getBoundingClientRect();
      // Keeps pace with a point a little below the middle of the screen, which
      // is about where you are reading.
      const p = reduced ? 1 : Math.max(0, Math.min(1, (window.innerHeight * 0.62 - r.top) / r.height));
      liveRef.current.style.strokeDashoffset = 1 - p;
      setLit(p >= 1);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(fill);
    };

    const draw = () => {
      if (!railRef.current) return;
      const w = railRef.current.clientWidth;
      const c = w / 2;
      const top = list.getBoundingClientRect().top;
      const ys = [...list.querySelectorAll('[data-bead]')].map((bead) => {
        const r = bead.getBoundingClientRect();
        return r.top - top + r.height / 2;
      });
      ys.push(list.offsetHeight);
      let d = `M${c} 0`;
      let prev = 0;
      ys.forEach((y, i) => {
        // Bowing one way then back between each pair, alternating, so it hangs
        // like wire instead of ruling a line.
        const bow = (i % 2 ? -1 : 1) * w * 0.5;
        d += `C${c + bow} ${prev + (y - prev) / 3} ${c - bow} ${prev + ((y - prev) * 2) / 3} ${c} ${y}`;
        prev = y;
      });
      ghostRef.current.setAttribute('d', d);
      liveRef.current.setAttribute('d', d);
      fill();
    };

    draw();
    // Photos arriving change the height of the list, and with it the wire.
    const observer = new ResizeObserver(draw);
    observer.observe(list);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const column = 'relative mx-auto max-w-[1000px] pl-[72px] pr-5 md:pl-[110px] md:pr-6';
  const margin = 'absolute left-2.5 w-11 overflow-visible md:left-6 md:w-[60px]';
  return (
    <>
      <div className={column}>
        <svg ref={railRef} aria-hidden="true" className={`${margin} top-0 h-full`} fill="none" strokeWidth="4">
          <path ref={ghostRef} stroke="#c9ddf0" />
          <path ref={liveRef} stroke="#4289cb" pathLength="1" strokeDasharray="1" strokeDashoffset="1" />
        </svg>
        <ol ref={listRef} className="relative pt-20 [counter-reset:step]">
          {children}
        </ol>
      </div>
      <section className={`${column} pb-28`}>
        <svg viewBox="0 0 60 90" aria-hidden="true" className={`${margin} top-0`} fill="none" stroke="#4289cb" strokeWidth="4">
          <defs>
            <radialGradient id="led-glow">
              <stop stopColor="#ffd94d" stopOpacity="0.8" />
              <stop offset="1" stopColor="#ffd94d" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle
            cx="30"
            cy="46"
            r="60"
            fill="url(#led-glow)"
            stroke="none"
            className="transition-opacity duration-500 motion-reduce:transition-none"
            style={{ opacity: lit ? 1 : 0 }}
          />
          <path d="M30 0V14" />
          <path
            d="M12 26C12 14 48 14 48 26V52C48 76 12 76 12 52Z"
            fill={lit ? '#ffe27a' : '#ffffff'}
            className="transition-[fill] duration-500 motion-reduce:transition-none"
          />
          <path d="M8 26H52" strokeWidth="5" strokeLinecap="round" />
        </svg>
        <h2 className="mb-6 font-brush text-[clamp(48px,6vw,72px)] leading-none text-ocean">{finishTitle}</h2>
        <div className="space-y-7">{finish}</div>
        <Link
          href="/blog"
          className="mt-7 inline-block rounded-full bg-butter px-6 py-3 font-gochi text-[23px] leading-none transition-transform hover:-translate-y-0.5"
        >
          See what else I made
        </Link>
      </section>
    </>
  );
}
