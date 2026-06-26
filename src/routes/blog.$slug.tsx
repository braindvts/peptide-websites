import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/SiteLayout";
import { getBlogPost } from "@/data/blog";
import { pageHead } from "@/seo";

export const Route = createFileRoute("/blog/$slug")({
  head: ({ params }) => {
    const post = getBlogPost(params.slug);
    return pageHead(post?.title ?? "Article", post?.excerpt);
  },
  component: BlogPost,
});

function BlogPost() {
  const { slug } = Route.useParams();
  const post = getBlogPost(slug);

  if (!post) {
    return (
      <PageShell>
        <section className="mx-auto max-w-3xl px-6 pt-32 pb-24">
          <h1 className="font-display text-3xl">Article not found</h1>
          <Link to="/blog" className="mt-4 inline-block text-sm underline underline-offset-4">
            ← All articles
          </Link>
        </section>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <article className="mx-auto max-w-3xl px-6 pt-32 pb-24">
        <Link to="/blog" className="text-sm text-muted-foreground hover:text-foreground">
          ← Research notes
        </Link>
        <p className="mt-6 text-xs text-muted-foreground">{new Date(post.date).toLocaleDateString()}</p>
        <h1 className="mt-2 font-display text-4xl">{post.title}</h1>
        <div className="mt-8 space-y-4 text-sm leading-relaxed text-foreground/85">
          {post.body.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </article>
    </PageShell>
  );
}
