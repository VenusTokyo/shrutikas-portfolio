import Image from 'next/image';

// The fish gather close round the hook at the end of the line, which hangs at
// the middle of the screen. Each is placed by its middle, as a share of the end
// screen, in a loose, uneven cluster rather than a ring, and swims in from the
// side its tail is on, so it arrives head first: the ones drawn facing right
// come in from the left, the ones facing left from the right.
//
// `vw` is its width on a wide screen, `min`/`max` keep it legible on a phone
// and small on a big monitor. `delay` staggers the arrivals. Once there, each
// glides a little way forward and back: `dx` is how far, in its facing
// direction, and `swim` how long one glide takes — all different, so they
// never fall into step.
const FISH = [
  { n: 7, iw: 412, ih: 269, from: 'left', x: 38, y: 33, vw: 7.5, min: 52, max: 120, delay: 0, dx: 22, swim: 5.2 },
  { n: 2, iw: 444, ih: 314, from: 'left', x: 27, y: 53, vw: 8.5, min: 58, max: 135, delay: 300, dx: 16, swim: 6.4 },
  { n: 8, iw: 322, ih: 206, from: 'left', x: 44, y: 63, vw: 6, min: 44, max: 95, delay: 560, dx: 28, swim: 4.3 },
  { n: 5, iw: 429, ih: 376, from: 'left', x: 34, y: 76, vw: 6, min: 44, max: 95, delay: 420, dx: 12, swim: 7.0 },
  { n: 3, iw: 617, ih: 318, from: 'right', x: 64, y: 39, vw: 8.5, min: 60, max: 135, delay: 150, dx: 20, swim: 5.8 },
  { n: 1, iw: 637, ih: 125, from: 'right', x: 72, y: 58, vw: 9.5, min: 66, max: 150, delay: 460, dx: 30, swim: 4.7 },
  { n: 4, iw: 537, ih: 220, from: 'right', x: 56, y: 70, vw: 7, min: 52, max: 110, delay: 680, dx: 18, swim: 5.5 },
  { n: 6, iw: 287, ih: 240, from: 'right', x: 67, y: 79, vw: 4.5, min: 36, max: 72, delay: 240, dx: 10, swim: 6.8 },
];

/**
 * The school that swims in once the hook has come to rest. Out of sight beyond
 * the screen's edges until `arrived`, then each eases in from its own side and
 * settles into a slow swim on the spot. Scrolling back up sends them off the
 * way they came.
 *
 * The arrival and the swim are on separate elements, so the two movements
 * never fight over one transform. Both are switched off for anyone who has
 * asked for less motion (see globals.css): the fish are simply there.
 */
export default function FishSchool({ arrived }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      {FISH.map((f) => {
        const width = `clamp(${f.min}px, ${f.vw}vw, ${f.max}px)`;
        const away = f.from === 'left' ? '-70vw' : '70vw';
        return (
          <div
            key={f.n}
            className="works-fish absolute"
            style={{
              left: `${f.x}%`,
              top: `${f.y}%`,
              width,
              opacity: arrived ? 1 : 0,
              transform: `translate(-50%, -50%) translateX(${arrived ? '0px' : away})`,
              // A long ease-out: quick off the mark, then gliding to a stop, as a
              // fish coasts in. Leaving uses the same curve, a touch quicker.
              transition: arrived
                ? `transform 1900ms cubic-bezier(.16,1,.3,1) ${f.delay}ms, opacity 700ms ease-out ${f.delay}ms`
                : 'transform 1100ms cubic-bezier(.7,0,.84,0), opacity 900ms ease-in',
            }}
          >
            <div
              className="works-fish-swim"
              style={{
                // Forward is right for the fish that came in from the left.
                '--swim-dx': `${f.from === 'left' ? f.dx : -f.dx}px`,
                animationDuration: `${f.swim}s`,
                animationDelay: `-${(f.n * 0.7).toFixed(1)}s`,
              }}
            >
              <Image
                src={`/fish/fish-${f.n}.png`}
                alt=""
                width={f.iw}
                height={f.ih}
                sizes={`${f.vw}vw`}
                className="h-auto w-full select-none"
                draggable={false}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
