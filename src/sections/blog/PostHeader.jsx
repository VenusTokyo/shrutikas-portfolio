import Link from 'next/link';
import { Loop, Photo } from './blocks';

export default function PostHeader({ post }) {
  return (
    <header className="mx-auto grid max-w-[1160px] items-center gap-12 px-6 pb-16 pt-7 md:grid-cols-2">
      <div>
        {!post.done && <p className="mb-4 font-gochi text-xl text-[#2f6ea9]">Draft. Only you can see this.</p>}
        <h1 className="font-brush text-[clamp(48px,6.4vw,84px)] leading-[0.95] text-ocean [text-wrap:balance]">
          {post.title}
        </h1>
        <p className="mt-4 font-gochi text-[23px] leading-snug">
          By{' '}
          <Link href="/" rel="author" className="underline decoration-ocean decoration-2 underline-offset-4">
            Shrutika Shaw
          </Link>
        </p>
        <p className="my-5 max-w-[19em] font-gochi text-[23px] leading-snug md:text-[26px]">{post.intro}</p>
        <p className="font-gochi text-[21px] leading-snug text-[#2f6ea9]">{post.facts}</p>
      </div>
      {post.cover ? (
        <Loop {...post.cover} priority className="max-h-[70vh] w-auto md:max-h-[600px]" />
      ) : (
        <Photo todo={post.coverTodo} shape="square" />
      )}
    </header>
  );
}
