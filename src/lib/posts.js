/**
 * The blog's tutorials, newest first. The first one gets the big spot at the
 * top of /blog.
 *
 * Adding one: an entry here, its body in src/posts/<slug>.jsx, and a line in
 * the BODIES map in src/pages/blog/[slug].js.
 *
 * `done` is what publishes it. Until then the live site shows its picture, or
 * the outline if it has none, with nothing to click and no page behind it, while
 * `npm run dev` lets you open the draft.
 */
export const POSTS = [
  {
    slug: 'hair-clip',
    done: true,
    title: 'How to make the viral digital hair clip',
    blurb: 'The easy tutorial for the cyberdeck girlies. A tiny screen that plays GIFs from your phone. It works on my desk, and next it goes in my hair.',
    intro: "The easy tutorial for the cyberdeck girlies. You'll make a tiny screen that plays the GIFs you send from your phone. Mine isn't on a clip yet, so this is the working screen part.",
    facts: 'The four main parts cost about ₹660. No experience needed, and no soldering if your parts come with pins on.',
    // What Google and link previews show. Keep the title under 60 letters and the
    // description under 155, or the end gets cut off.
    seo: {
      title: 'Viral Digital Hair Clip Tutorial: DIY One That Plays GIFs',
      description: 'Easy DIY tutorial for the cyberdeck girlies: build the tiny screen for a digital hair clip and send it GIFs from your phone. Free code, no experience.',
    },
    // The day it goes live, as 'YYYY-MM-DD'. Set it together with `done`.
    date: '2026-12-28',
    // Drawn on /blog until there is a cover.
    outline: { src: '/blog/hair-clip-outline.svg', w: 736, h: 742 },
    // The looping cut-out on /blog and at the top of the post, and the plain picture used when
    // someone shares the link. All paths under /public.
    cover: {
      src: '/blog/hair-clip/gif-on-screen.webp',
      still: '/blog/hair-clip/gif-on-screen-still.webp',
      w: 533,
      h: 878,
      alt: 'The small screen playing a GIF of a cartoon character with cat ears, surrounded by pink bubbles and gold sparkles',
      // The top of the post on a desktop, 1200x630. Give a new picture a new
      // name: chat apps keep showing the old one for an address they know.
      share: '/blog/hair-clip/link-preview.jpg',
      shareAlt: 'How to make the viral digital hair clip, by Shrutika Shaw, next to the small screen playing a GIF',
    },
  },
];

const isDev = process.env.NODE_ENV !== 'production';

/** Whether a post has a page: always while developing, only once done when live. */
export const isOpen = (post) => post.done || isDev;
