import Image from 'next/image';

// Each kind of fish at the size it would be next to the others: the angelfish
// and the betta are the big ones, the little fish are tiny, the sardines long
// and slim. Widths are on a wide screen (`vw`), held to `min`/`max` pixels so
// a phone can still see the small ones and a big monitor doesn't blow them up.
const KINDS = {
  1: { iw: 637, ih: 125, faces: 'left', vw: 8, min: 56, max: 130 }, // sardine
  2: { iw: 444, ih: 314, faces: 'right', vw: 10.5, min: 70, max: 170 }, // angelfish
  3: { iw: 617, ih: 318, faces: 'left', vw: 9.5, min: 64, max: 150 }, // betta
  4: { iw: 537, ih: 220, faces: 'left', vw: 5, min: 38, max: 82 }, // clownfish
  5: { iw: 429, ih: 376, faces: 'right', vw: 6, min: 44, max: 96 }, // anglerfish
  6: { iw: 287, ih: 240, faces: 'left', vw: 4.2, min: 32, max: 68 }, // pufferfish
  7: { iw: 412, ih: 269, faces: 'right', vw: 7, min: 50, max: 112 }, // butterflyfish
  8: { iw: 322, ih: 206, faces: 'right', vw: 3.4, min: 26, max: 56 }, // little fish
};

// The school round the hook, which hangs at the middle of the screen. Some kinds
// come in pairs or small groups, as fish do. Each is placed by the middle of
// its swim, as a share of the end screen, in a loose and uneven cluster.
//
// Each swims steadily forward, the way it faces, along a short lane through its
// place: `lane` is how long, in vw, and `swim` how many seconds one pass takes
// (the small ones dart, the big ones cruise). It fades in at the start of the
// lane and out at the end, then starts over, so the school keeps moving past
// the hook without ever leaving it. `at` is how far along its lane it is when
// it arrives, and `s` nudges its size so no two of a kind match. `delay`
// staggers the arrivals.
const FISH = [
  { n: 2, x: 34, y: 40, s: 1, lane: 15, swim: 21, at: 0.45, delay: 0 },
  { n: 7, x: 41, y: 27, s: 1, lane: 14, swim: 16, at: 0.6, delay: 200 },
  { n: 8, x: 27, y: 61, s: 1, lane: 20, swim: 9, at: 0.35, delay: 450 },
  { n: 8, x: 31, y: 66, s: 0.85, lane: 20, swim: 9.5, at: 0.42, delay: 520 },
  { n: 8, x: 45, y: 71, s: 1.1, lane: 18, swim: 8.5, at: 0.55, delay: 600 },
  { n: 5, x: 36, y: 75, s: 1, lane: 10, swim: 18, at: 0.5, delay: 380 },
  { n: 3, x: 64, y: 34, s: 1, lane: 16, swim: 19, at: 0.5, delay: 120 },
  { n: 1, x: 70, y: 51, s: 1, lane: 22, swim: 13, at: 0.4, delay: 300 },
  { n: 1, x: 77, y: 56, s: 0.8, lane: 22, swim: 13.5, at: 0.47, delay: 360 },
  { n: 4, x: 58, y: 63, s: 1, lane: 14, swim: 12, at: 0.6, delay: 650 },
  { n: 4, x: 66, y: 72, s: 0.85, lane: 14, swim: 12.5, at: 0.36, delay: 720 },
  { n: 6, x: 60, y: 77, s: 1, lane: 8, swim: 20, at: 0.5, delay: 260 },
];

/**
 * The school that swims in once the hook has come to rest. Out of sight beyond
 * the screen's edges until `arrived`, then each eases in from the side behind
 * it, head first, and carries on swimming forward along its lane. Scrolling back up sends them off the
 * way they came.
 *
 * The arrival and the swim are on separate elements, so the two movements
 * never fight over one transform. The swim is held still until the school
 * arrives, so each fish turns up partway along its lane, in plain sight. Both are switched off for anyone who has
 * asked for less motion (see globals.css): the fish are simply there.
 */
export default function FishSchool({ arrived }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      {FISH.map((f, i) => {
        const k = KINDS[f.n];
        const width = `clamp(${Math.round(k.min * f.s)}px, ${(k.vw * f.s).toFixed(2)}vw, ${Math.round(k.max * f.s)}px)`;
        // It comes in from behind itself, and swims on the way it was going.
        const forward = k.faces === 'right' ? 1 : -1;
        const away = `${-forward * 70}vw`;
        return (
          <div
            // eslint-disable-next-line react/no-array-index-key -- a fixed list; some fish repeat
            key={i}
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
                '--lane': `${forward * f.lane}vw`,
                animationDuration: `${f.swim}s`,
                animationDelay: `-${(f.at * f.swim).toFixed(2)}s`,
                animationPlayState: arrived ? 'running' : 'paused',
              }}
            >
              <Image
                src={`/fish/fish-${f.n}.png`}
                alt=""
                width={k.iw}
                height={k.ih}
                sizes={`${k.vw}vw`}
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
