// Geometry for the line that runs down the Works page.
//
// Everything here works in a section frame's own pixels: the frame is one
// screen, the line enters through the middle of its top edge and leaves through
// the middle of its bottom edge, and each frame builds its own piece. Because
// every piece starts and ends at the same x, the pieces meet when one frame
// scrolls away and the next arrives, and the line reads as one unbroken string.

/**
 * A smooth curve through a list of points, as SVG path data: a Catmull-Rom
 * spline written out as cubic Béziers. Easier to hand-tune than raw control
 * points, since every point you list is one the pen actually passes through.
 */
export function throughPoints(points) {
  return points
    .map((c, i) => {
      if (i === 0) return `M${c[0]} ${c[1]}`;
      const a = points[i - 2] || points[i - 1];
      const b = points[i - 1];
      const e = points[i + 1] || c;
      const c1 = [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6];
      const c2 = [c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6];
      return `C${r(c1[0])} ${r(c1[1])} ${r(c2[0])} ${r(c2[1])} ${r(c[0])} ${r(c[1])}`;
    })
    .join(' ');
}

const r = (n) => Math.round(n * 10) / 10;
const PAIR = /(-?\d*\.?\d+) (-?\d*\.?\d+)/g;

// Path data here is only ever absolute M and C commands with space-separated
// pairs, so moving or scaling it is a matter of rewriting every pair.
function mapPairs(d, fn) {
  return d.replace(PAIR, (_, x, y) => {
    const [nx, ny] = fn(+x, +y);
    return `${r(nx)} ${r(ny)}`;
  });
}

function pairs(d) {
  return Array.from(d.matchAll(PAIR), (m) => [+m[1], +m[2]]);
}

/**
 * Scale a mark into a box and centre it there, keeping its proportions.
 * Returns the moved path plus where the pen starts and finishes, and the
 * direction it is travelling as it finishes (so the line can leave smoothly).
 */
export function placeMark(mark, box) {
  const [x0, y0, x1, y1] = mark.bbox;
  const s = Math.min(box.w / (x1 - x0), box.h / (y1 - y0));
  const tx = box.x + (box.w - (x1 - x0) * s) / 2 - x0 * s;
  const ty = box.y + (box.h - (y1 - y0) * s) / 2 - y0 * s;
  const d = mapPairs(mark.d, (x, y) => [x * s + tx, y * s + ty]);
  const p = pairs(d);
  const end = p[p.length - 1];
  const before = p[p.length - 2];
  const len = Math.hypot(end[0] - before[0], end[1] - before[1]) || 1;
  return {
    d,
    start: p[0],
    end,
    heading: [(end[0] - before[0]) / len, (end[1] - before[1]) / len],
  };
}

/** Drop the leading moveto, so a piece can carry on from where the last stopped. */
export const continuing = (d) => d.replace(/^M[^C]*/, '').trim();

/**
 * The three pieces of a work's frame: in from the top edge, the mark itself,
 * and out through the bottom edge. Returned separately because each is drawn
 * over its own stretch of scrolling.
 */
export function workLineParts({ w, h, mark, box, gutter = 0 }) {
  const cx = w / 2;
  const placed = placeMark(mark, box);
  const [sx, sy] = placed.start;
  const [ex, ey] = placed.end;
  const [hx, hy] = placed.heading;

  // In: drops from the top edge and arrives travelling downward, which is how
  // both marks begin.
  // The first handle is kept short so the line leaves the middle early and
  // heads over the mark's side, rather than hanging down into the site's column.
  const k = Math.min(sy * 0.5, 160);
  const entry = `M${r(cx)} 0 C${r(cx)} ${r(sy * 0.2)} ${r(sx)} ${r(sy - k)} ${r(sx)} ${r(sy)}`;

  // On a phone the site sits straight below the mark, so heading for the middle
  // of the bottom edge would run the line through the description. With a
  // gutter it goes down the right-hand margin instead and only swings back to
  // the middle at the very bottom, where the next frame picks it up.
  if (gutter) {
    const gx = w - gutter;
    const out = throughPoints([
      [ex, ey], [gx, ey + h * 0.06], [gx, h * 0.5], [gx, h * 0.86],
      [cx + (gx - cx) * 0.35, h * 0.96], [cx, h],
    ]);
    return [entry, continuing(placed.d), continuing(out)];
  }

  // Out: carries on a little in the direction the mark finished in, comes down
  // the mark's own column — clear of the site beside it — and only swings over
  // to the middle of the bottom edge at the very end. Kept inside the frame so
  // it never runs off the side of the screen.
  // Only a short push in the finishing direction: a long one drove the bee's
  // line out to the screen edge and back in a hairpin.
  const reach = Math.min(45, w * 0.035);
  const mx = box.x + box.w / 2;
  const out = throughPoints([
    [ex, ey],
    [Math.max(40, Math.min(w - 40, ex + hx * reach)), ey + Math.max(hy * reach, 36)],
    [mx, Math.max(ey + 80, h * 0.85)],
    [cx + (mx - cx) * 0.35, h * 0.95],
    [cx, h],
  ]);

  return [entry, continuing(placed.d), continuing(out)];
}
