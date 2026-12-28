import BlogLayout from '../../sections/blog/BlogLayout';
import BlogHome from '../../sections/blog/BlogHome';
import { POSTS } from '../../lib/posts';

export default function Blog() {
  return (
    <BlogLayout
      title="Easy DIY Tech Tutorials"
      description="Easy DIY tech tutorials in plain words. Things Shrutika Shaw made by hand and with a bit of code, with every step to make them too."
      path="/blog"
      back={{ href: '/', label: "Shrutika's world" }}
    >
      <BlogHome posts={POSTS} />
    </BlogLayout>
  );
}
