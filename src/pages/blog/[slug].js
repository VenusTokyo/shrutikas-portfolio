import BlogLayout from '../../sections/blog/BlogLayout';
import PostHeader from '../../sections/blog/PostHeader';
import { POSTS, isOpen } from '../../lib/posts';
import HairClip from '../../posts/hair-clip';

const BODIES = {
  'hair-clip': HairClip,
};

export default function Post({ slug }) {
  const post = POSTS.find((p) => p.slug === slug);
  const Body = BODIES[slug];
  return (
    <BlogLayout
      title={post.title}
      seoTitle={post.seo?.title}
      description={post.seo?.description ?? post.intro}
      path={`/blog/${slug}`}
      image={post.cover?.share}
      imageAlt={post.cover?.shareAlt}
      type="article"
      date={post.date}
      back={{ href: '/blog', label: 'Back to the blog' }}
    >
      <main>
        <PostHeader post={post} />
        <Body />
      </main>
    </BlogLayout>
  );
}

// Drafts are left out of the live build altogether, so their address is a 404
// there rather than a page nobody has linked to yet.
export function getStaticPaths() {
  return {
    paths: POSTS.filter(isOpen).map(({ slug }) => ({ params: { slug } })),
    fallback: false,
  };
}

export function getStaticProps({ params }) {
  return { props: { slug: params.slug } };
}
