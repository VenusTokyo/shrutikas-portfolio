import { Caveat_Brush, Nunito_Sans } from 'next/font/google';

const brush = Caveat_Brush({
  weight: ['400'],
  subsets: ['latin'],
  variable: '--font-brush',
  display: 'swap',
});

const read = Nunito_Sans({
  weight: ['400', '700'],
  subsets: ['latin'],
  variable: '--font-read',
  display: 'swap',
});

// Goes on whatever wraps the blog's own type. Kept out of _app so the rest of
// the site doesn't download two fonts it never uses.
export const blogFonts = `${brush.variable} ${read.variable}`;
