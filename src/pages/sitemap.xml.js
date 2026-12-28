import { POSTS } from '../lib/posts';
import { SITE_URL } from '../lib/site';

/** The list of pages search engines read. Only finished posts are on it. */
export function getServerSideProps({ res }) {
  const done = POSTS.filter((p) => p.done);
  const pages = [{ path: '/' }, ...(done.length ? [{ path: '/blog' }] : []), ...done.map((p) => ({ path: `/blog/${p.slug}`, date: p.date }))];
  res.setHeader('Content-Type', 'application/xml');
  res.write(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages
      .map(({ path, date }) => `  <url><loc>${SITE_URL}${path}</loc>${date ? `<lastmod>${date}</lastmod>` : ''}</url>`)
      .join('\n')}\n</urlset>\n`,
  );
  res.end();
  return { props: {} };
}

export default function Sitemap() {
  return null;
}
