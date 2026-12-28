import Image from 'next/image';
import Link from 'next/link';
import { POSTS, isOpen } from '../../lib/posts';
import { blogFonts } from './fonts';

/**
 * The way into the blog from the home page. Stays away until there is something
 * finished to read, so the live site never sends anyone to an empty blog.
 */
export default function BlogTeaser() {
  const post = POSTS.find((p) => p.done) ?? POSTS.find(isOpen);
  if (!post) return null;
  const art = post.art ?? post.outline;
  return (
    <section id="blog" className={`${blogFonts} px-6 py-24 md:py-32`}>
      <Link
        href="/blog"
        className="group mx-auto grid max-w-[1000px] items-center gap-10 rounded focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-8 focus-visible:outline-ocean md:grid-cols-2"
      >
        <div>
          <h2 className="origin-left -rotate-[4deg] font-brush text-[clamp(96px,13vw,170px)] leading-[0.8] text-ocean">
            Blog
          </h2>
          <p className="mt-8 max-w-[19em] font-gochi text-[23px] leading-snug md:text-[26px]">
            Things I made with my hands and a bit of code, and how you can make them too.
          </p>
          <span className="mt-5 inline-block border-b-[3px] border-butter pb-1 font-gochi text-2xl leading-none">
            See what I made
          </span>
        </div>
        <Image
          src={art.src}
          alt=""
          width={art.w}
          height={art.h}
          sizes="(max-width: 767px) 70vw, 400px"
          className="mx-auto h-auto w-[70%] max-w-[400px] transition-transform duration-300 group-hover:rotate-[4deg] group-hover:scale-[1.03] motion-reduce:transition-none md:w-full"
        />
      </Link>
    </section>
  );
}
