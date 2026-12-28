import { POSTS } from '../lib/posts';

const SITE_URL = 'https://shrutika.space';

/** The list of pages search engines read. Only finished posts are on it. */
export function getServerSideProps({ res }) {
  const done = POSTS.filter((p) => p.done);
  const pages = ['', ...(done.length ? ['/blog'] : []), ...done.map((p) => `/blog/${p.slug}`)];
  res.setHeader('Content-Type', 'application/xml');
  res.write(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages
      .map((path) => `  <url><loc>${SITE_URL}${path}</loc></url>`)
      .join('\n')}\n</urlset>\n`,
  );
  res.end();
  return { props: {} };
}

export default function Sitemap() {
  return null;
}
