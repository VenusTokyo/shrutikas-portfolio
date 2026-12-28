import Head from 'next/head';
import Link from 'next/link';
import Footer from '../v2/Footer';
import { blogFonts } from './fonts';
import { SITE_URL } from '../../lib/site';

/** The dotted page, the way back, and everything a link preview reads. */
export default function BlogLayout({ title, seoTitle, description, path, image = '/og.png', imageAlt, type = 'website', date, back, children }) {
  const url = `${SITE_URL}${path}`;
  const card = `${SITE_URL}${image}`;
  const searchTitle = seoTitle ?? `${title} | Shrutika's World`;
  const author = { '@type': 'Person', name: 'Shrutika Shaw', url: SITE_URL };
  // Tells search engines this is a post, who wrote it and which picture is its own.
  const article = type === 'article' && {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: title,
    description,
    image: card,
    url,
    mainEntityOfPage: url,
    author,
    publisher: author,
    inLanguage: 'en',
    ...(date && { datePublished: date, dateModified: date }),
  };
  return (
    <>
      <Head>
        <title>{searchTitle}</title>
        <meta name="robots" content="max-image-preview:large" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
        <link rel="manifest" href="/site.webmanifest" />
        <meta name="description" content={description} />
        <meta name="author" content="Shrutika Shaw" />
        <link rel="canonical" href={url} />
        <meta property="og:type" content={type} />
        <meta property="og:site_name" content="Shrutika's World" />
        <meta property="og:url" content={url} />
        <meta property="og:title" content={seoTitle ?? title} />
        <meta property="og:description" content={description} />
        <meta property="og:image" content={card} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        {imageAlt && <meta property="og:image:alt" content={imageAlt} />}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={seoTitle ?? title} />
        <meta name="twitter:description" content={description} />
        <meta name="twitter:image" content={card} />
        <meta name="twitter:creator" content="@QuiteIronical" />
        {article && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(article) }} />}
      </Head>
      <div className={`${blogFonts} overflow-x-clip bg-[#fdfcf8] font-read text-[17px] leading-relaxed text-navy-dark [background-image:radial-gradient(rgba(66,137,203,0.35)_1.5px,transparent_1.5px)] [background-size:40px_40px] md:text-lg md:leading-relaxed`}>
        <nav className="mx-auto max-w-[1160px] px-6 pt-5">
          <Link
            href={back.href}
            className="inline-block py-3 font-gochi text-[22px] leading-none underline-offset-4 hover:underline"
          >
            {back.label}
          </Link>
        </nav>
        {children}
      </div>
      <Footer />
    </>
  );
}
