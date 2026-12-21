import { throughPoints } from './workLine';

// The marks the line writes beside each work. Each is one continuous stroke in
// its own little coordinate space; `bbox` is the space it occupies, which is
// what gets scaled to fit the frame. The pen enters at the first point and
// leaves from the last.

// A cursive "ab" after the Abekus logo. It drops in from above, loops round for
// the a, rises into the tall loop of the b, comes down the stem, rounds the
// bowl, ties it off and leaves to the right. Listed as the points the pen passes
// through rather than as curve handles, so it can be nudged by hand.
const AB = {
  d: throughPoints([
    [22, -12], [21, 4], [19, 14], [14, 13.2], [9, 16.5], [7.6, 23], [10.5, 28.6],
    [15.5, 28.4], [19.2, 22], [19.8, 15], [19.6, 22.5], [20.6, 28.8], [24, 29.4],
    [27.5, 25], [30.6, 15], [32.6, 6], [32, 1], [29.6, 1.6], [28.6, 7], [28.8, 17],
    [29.2, 29], [32, 30], [36.5, 28.4], [38, 23.5], [35.5, 19.8], [32, 20.6],
    [33, 23.2], [36, 21.8], [41, 21.2], [46, 22.5],
  ]),
  bbox: [7, -12, 46, 31],
};

// LectureBee's own bee, lifted from its logo, where it is already drawn as a
// single stroke.
const BEE = {
  d: 'M15 21 C20 40 24 58 32 68 C40 78 62 82 76 74 C86 68 84 56 72 56 C60 56 46 60 40 66 C28 50 16 22 32 13 C46 5 56 30 52 58 C62 30 82 14 92 24 C99 33 84 50 60 60 C56 66 56 74 58 80 C68 82 84 82 96 76',
  bbox: [14, 5, 99, 82],
};

/**
 * Newest first. Adding a work is one more entry here: a short muted scroll
 * recording for the card, a poster frame for before it loads, and a
 * single-stroke mark for the line to write. Sides alternate on their own.
 *
 * `embeddable` says whether the site lets itself be shown inside another page.
 * abekus.ai sends `X-Frame-Options: SAMEORIGIN`, so it cannot be: opening it
 * plays the full recording instead, with the live link beside it.
 */
export const WORKS = [
  {
    id: 'abekus',
    name: 'Abekus',
    kind: 'landing page',
    role: 'design + build',
    url: 'https://abekus.ai/',
    description:
      'The front door of an AI job platform for job seekers in India. Designed the page from scratch, then built it.',
    preview: { src: '/works/abekus-card.mp4', poster: '/works/abekus-poster.webp' },
    recording: '/works/abekus.mp4',
    embeddable: false,
    mark: AB,
  },
  {
    id: 'lecturebee',
    name: 'LectureBee',
    kind: 'website',
    role: 'design + build',
    url: 'https://lecturebee.com/',
    description:
      'Writes question papers, checks answer sheets and builds class reports for teachers. Designed the whole site, then built it.',
    preview: { src: '/works/lecturebee-card.mp4', poster: '/works/lecturebee-poster.webp' },
    recording: null,
    embeddable: true,
    mark: BEE,
  },
];
