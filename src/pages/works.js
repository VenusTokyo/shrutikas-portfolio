import { useCallback, useState } from 'react';
import Head from 'next/head';
import WorksTitle from '../sections/works/WorksTitle';
import WorkSection from '../sections/works/WorkSection';
import WorksEnd from '../sections/works/WorksEnd';
import WorkViewer from '../sections/works/WorkViewer';
import SeaBackdrop from '../sections/works/SeaBackdrop';
import Footer from '../sections/v2/Footer';
import { WORKS } from '../lib/works';

const SITE_URL = 'https://shrutika.space';
const PAGE_URL = `${SITE_URL}/works`;
const OG_IMAGE = `${SITE_URL}/og.png`;
const TITLE = "Works · Shrutika's World";
const DESCRIPTION = 'Sites Shrutika Shaw designed and built: Abekus and LectureBee.';

export default function Works() {
  const [open, setOpen] = useState(null);
  const close = useCallback(() => setOpen(null), []);

  return (
    <>
      <Head>
        <title>{TITLE}</title>
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
        <link rel="manifest" href="/site.webmanifest" />
        <meta name="description" content={DESCRIPTION} />
        <link rel="canonical" href={PAGE_URL} />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Shrutika's World" />
        <meta property="og:url" content={PAGE_URL} />
        <meta property="og:title" content={TITLE} />
        <meta property="og:description" content={DESCRIPTION} />
        <meta property="og:image" content={OG_IMAGE} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={TITLE} />
        <meta name="twitter:description" content={DESCRIPTION} />
        <meta name="twitter:image" content={OG_IMAGE} />
      </Head>
      {/* overflow-x-clip, not -hidden. Hidden on one axis turns the element into
          a scroll container, and a sticky child sticks to its nearest scroll
          container — which would be this <main>, which never scrolls, so the
          works would never pin. Clip trims the sideways overflow without that. */}
      <main className="min-h-screen overflow-x-clip bg-butter/10 text-navy-dark [background-image:radial-gradient(rgba(66,137,203,0.35)_1.5px,transparent_1.5px)] [background-size:40px_40px]">
        <WorksTitle />
        {/* The sea sits behind the works, up to the footer — first in the
            wrapper, so the sections, which come after it, paint over it. The
            title screen is left clear: just the word and the line. */}
        <div className="relative">
          <SeaBackdrop count={4 + WORKS.length * 5} />
          {WORKS.map((work, i) => (
            <WorkSection key={work.id} work={work} index={i} onOpen={setOpen} />
          ))}
          <WorksEnd />
        </div>
        <Footer worksLink={false} />
      </main>
      <WorkViewer work={open} onClose={close} />
    </>
  );
}
