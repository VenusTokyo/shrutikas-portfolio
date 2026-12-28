import Link from 'next/link';
import { POSTS } from '../../lib/posts';
import { blogFonts } from './fonts';

/** The home page's way into the blog: the finished posts, by title. */
export default function BlogList() {
  const posts = POSTS.filter((p) => p.done);
  if (!posts.length) return null;
  return (
    <section id="blog" className={`${blogFonts} px-6 py-20 text-center md:py-28`}>
      <h2 className="font-brush text-[clamp(80px,11vw,140px)] leading-[0.8] text-ocean">
        <Link
          href="/blog"
          className="inline-block -rotate-[4deg] rounded focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-8 focus-visible:outline-ocean"
        >
          Blog
        </Link>
      </h2>
      <ul className="mt-10 space-y-5">
        {posts.map((post) => (
          <li key={post.slug}>
            <Link
              href={`/blog/${post.slug}`}
              className="rounded font-gochi text-[28px] leading-snug underline decoration-butter decoration-[3px] underline-offset-8 transition-colors hover:text-ocean focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-4 focus-visible:outline-ocean md:text-[36px]"
            >
              {post.title}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
