import { useEffect, useRef } from 'react';

/**
 * The wire running from one object to the next on /blog. It is measured off the
 * pictures wherever the layout happens to put them, so adding a post needs no
 * drawing. Hidden on a phone, where everything is one column and the wire would
 * only run through the words.
 */
export default function Thread() {
  const svgRef = useRef(null);
  const pathRef = useRef(null);

  useEffect(() => {
    const box = svgRef.current.parentElement;
    const draw = () => {
      // The observer can fire once more while the page is being left.
      if (!pathRef.current) return;
      const b = box.getBoundingClientRect();
      const stops = [...box.querySelectorAll('[data-thread]')].map((el) => {
        const r = el.getBoundingClientRect();
        return {
          x: r.left - b.left + r.width / 2,
          y: r.top - b.top + r.height / 2,
          w: r.width,
          h: r.height,
          solid: el.dataset.thread === 'solid',
        };
      });
      let d = '';
      for (let i = 1; i < stops.length; i++) {
        const from = stops[i - 1];
        const to = stops[i];
        // An outline is see-through, so the wire stops at its edge instead of
        // disappearing behind it.
        const side = Math.sign(from.x - to.x) || 1;
        const y0 = from.solid ? from.y : from.y + from.h * 0.44;
        const x1 = to.solid ? to.x : to.x + side * to.w * 0.36;
        if (i === 1) {
          // The first stretch is the long one, and has room for a loop.
          const mx = (from.x + to.x) / 2;
          const my = (y0 + to.y) / 2 + 40;
          d += `M${from.x} ${y0}C${from.x - 60} ${y0 + 330} ${mx + 190} ${my + 70} ${mx} ${my}`;
          d += `S${mx - 60} ${my - 110} ${mx + 20} ${my - 60}S${to.x + 60} ${to.y - 190} ${x1} ${to.y}`;
        } else {
          d += `M${from.x} ${y0}C${from.x - side * 60} ${y0 + 290} ${x1 + side * 170} ${to.y + 200} ${x1} ${to.y}`;
        }
      }
      pathRef.current.setAttribute('d', d);
    };
    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  return (
    <svg
      ref={svgRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 hidden h-full w-full overflow-visible text-ocean md:block"
    >
      <path ref={pathRef} fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}
