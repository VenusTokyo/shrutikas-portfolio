import { useEffect, useRef, useState } from 'react';

/**
 * The live pixel size of an element. The Works line is drawn in real pixels
 * rather than a scaled viewBox — scaling it would stretch the handwriting along
 * with the screen — so it needs the size of the frame it is drawn in.
 *
 * Starts at zero, so nothing is drawn on the server; the real size lands on
 * mount and again whenever the frame changes shape.
 */
export function useFrameSize() {
  const ref = useRef(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize((s) =>
        Math.round(s.w) === Math.round(width) && Math.round(s.h) === Math.round(height)
          ? s
          : { w: width, h: height }
      );
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return [ref, size];
}
