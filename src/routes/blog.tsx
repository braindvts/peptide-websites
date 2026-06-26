import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/SiteLayout";
import { blogPosts } from "@/data/blog";
import { pageHead } from "@/seo";

export const Route = createFileRoute("/blog")({
  head: () => pageHead("Research notes", "Peptide purity, stacking, and shipping guides from Pulse Labs."),
  component: BlogIndex,
});

function BlogIndex() {
  return (
    <PageShell>
      <section className="mx-auto max-w-3xl px-6 pt-32 pb-24">
        <h1 className="font-display text-4xl">Research notes</h1>
        <p className="mt-3 text-muted-foreground">Guides on purity, stacks, and lab best practices.</p>
        <ul className="mt-10 divide-y divide-border border-y border-border">
          {blogPosts.map((post) => (
            <li key={post.slug} className="py-6">
              <Link to="/blog/$slug" params={{ slug: post.slug }} className="group block">
                <p className="text-xs text-muted-foreground">{new Date(post.date).toLocaleDateString()}</p>
                <h2 className="mt-1 font-display text-xl group-hover:underline underline-offset-4">
                  {post.title}
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">{post.excerpt}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </PageShell>
  );
}
