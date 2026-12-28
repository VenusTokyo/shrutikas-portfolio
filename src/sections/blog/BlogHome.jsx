import Image from 'next/image';
import Link from 'next/link';
import Thread from './Thread';
import { isOpen } from '../../lib/posts';

const CALL = 'mt-4 inline-block border-b-[3px] border-butter pb-1 font-gochi text-2xl leading-none';

function Art({ post, sizes, priority, className }) {
  const look = `object-contain transition-transform duration-300 motion-reduce:transition-none ${
    isOpen(post) ? 'group-hover:rotate-[4deg] group-hover:scale-[1.03]' : ''
  } ${className}`;
  if (post.cover) {
    const { src, still, w, h } = post.cover;
    return (
      <picture>
        <source media="(prefers-reduced-motion: reduce)" srcSet={still} />
        {/* next/image would flatten the animation. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img data-thread="solid" src={src} alt="" width={w} height={h} loading={priority ? 'eager' : 'lazy'} className={look} />
      </picture>
    );
  }
  return (
    <Image
      data-thread="outline"
      src={post.outline.src}
      alt=""
      width={post.outline.w}
      height={post.outline.h}
      sizes={sizes}
      priority={priority}
      className={look}
    />
  );
}

function Words({ post, size }) {
  return (
    <>
      <h2 className={`font-gochi leading-none [text-wrap:balance] ${size}`}>{post.title}</h2>
      <p className="mt-2.5 max-w-[30em]">{post.blurb}</p>
      {!post.done && <p className="mt-3 font-gochi text-xl leading-tight text-[#2f6ea9]">Still making this one</p>}
      {isOpen(post) && <span className={CALL}>{post.done ? 'Make this one' : 'Open the draft'}</span>}
    </>
  );
}

// A post with nowhere to go yet is plain content, not a dead link.
function Item({ post, className, children }) {
  return isOpen(post) ? (
    <Link
      href={`/blog/${post.slug}`}
      className={`group rounded focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-8 focus-visible:outline-ocean ${className}`}
    >
      {children}
    </Link>
  ) : (
    <div className={className}>{children}</div>
  );
}

/**
 * Every tutorial as the object itself rather than a card about it, strung
 * together on one wire. One without a picture yet is only an outline.
 */
export default function BlogHome({ posts }) {
  const [first, ...rest] = posts;
  return (
    <main className="relative isolate pb-24 md:pb-32">
      <Thread />
      <div className="mx-auto max-w-[1160px] px-6">
        {/* The picture is laid over the right-hand side of this box from inside
            the link, so on a wide screen the link's words can carry straight on
            under the title. */}
        <div className="relative pt-9 md:min-h-[38rem] md:pb-10">
          <header className="md:w-[44%]">
            <h1 className="origin-left -rotate-[4deg] font-brush text-[clamp(110px,17vw,230px)] leading-[0.8] text-ocean">
              Blog
            </h1>
            <p className="mt-9 max-w-[19em] font-gochi text-[23px] leading-snug md:text-[26px]">
              Things I made with my hands and a bit of code, and how you can make them too.
            </p>
          </header>
          <Item post={first} className="mt-12 block md:w-[42%]">
            <Words post={first} size="text-[40px] md:text-[44px]" />
            <Art
              post={first}
              priority
              sizes="(max-width: 767px) 78vw, 560px"
              className="mx-auto mt-6 h-auto w-[78%] md:absolute md:right-0 md:top-0 md:mt-0 md:h-full md:max-h-[600px] md:w-[52%]"
            />
          </Item>
        </div>

        {rest.length > 0 && (
          <div className="grid gap-14 pt-16 md:grid-cols-2 md:gap-x-20 md:pt-24">
            {rest.map((post, i) => (
              <Item
                key={post.slug}
                post={post}
                className={`grid grid-cols-[110px_1fr] items-center gap-5 md:grid-cols-[150px_1fr] md:gap-7 lg:grid-cols-[200px_1fr] ${
                  i % 2 ? 'md:translate-y-24' : ''
                }`}
              >
                <Art post={post} sizes="200px" className="max-h-[300px] w-full" />
                <div>
                  <Words post={post} size="text-[32px] md:text-[34px]" />
                </div>
              </Item>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
