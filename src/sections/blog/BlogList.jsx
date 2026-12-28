import Image from 'next/image';
import Link from 'next/link';
import { POSTS } from '../../lib/posts';

/** The home page's way into the blog: the finished posts, in words only. */
export default function BlogList() {
  const posts = POSTS.filter((p) => p.done);
  if (!posts.length) return null;
  return (
    <section id="blog" className="px-6 py-20 text-center md:py-28">
      <h2>
        <Link
          href="/blog"
          className="inline-block rounded transition-transform hover:-translate-y-1 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-8 focus-visible:outline-ocean"
        >
          <Image src="/blog/icon.png" alt="Blog" width={100} height={100} unoptimized className="h-20 w-20 md:h-24 md:w-24" />
        </Link>
      </h2>
      {posts.map((post) => (
        <Link
          key={post.slug}
          href={`/blog/${post.slug}`}
          className="group mx-auto mt-7 block max-w-[900px] rounded font-gochi focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-8 focus-visible:outline-ocean"
        >
          <h3 className="text-[clamp(44px,7vw,88px)] leading-[0.98] text-ocean [text-wrap:balance]">{post.title}</h3>
          <p className="mx-auto mt-5 max-w-[27em] text-[22px] leading-snug md:text-[27px]">{post.blurb}</p>
          <span className="mt-6 inline-block border-b-[3px] border-butter pb-1 text-2xl leading-none transition-colors group-hover:border-ocean md:text-[28px]">
            Make this one
          </span>
        </Link>
      ))}
    </section>
  );
}
