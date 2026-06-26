import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/SiteLayout";
import { affiliatesContent } from "@/data/content";
import { pageHead } from "@/seo";

export const Route = createFileRoute("/affiliates")({
  head: () => pageHead("Affiliate program", affiliatesContent.description),
  component: AffiliatesPage,
});

function AffiliatesPage() {
  return (
    <PageShell>
      <article className="mx-auto max-w-3xl px-6 pt-32 pb-24">
        <h1 className="font-display text-4xl">{affiliatesContent.title}</h1>
        <p className="mt-3 text-muted-foreground">{affiliatesContent.description}</p>
        <div className="mt-10 space-y-8">
          {affiliatesContent.sections.map((section, i) => (
            <section key={i}>
              {section.heading && <h2 className="font-display text-xl">{section.heading}</h2>}
              <div className={`space-y-3 text-sm leading-relaxed ${section.heading ? "mt-3" : ""}`}>
                {section.paragraphs.map((p, j) => (
                  <p key={j}>{p}</p>
                ))}
              </div>
            </section>
          ))}
        </div>
        <Link
          to="/contact"
          className="mt-10 inline-flex rounded-full border border-foreground bg-foreground px-6 py-2.5 text-sm font-medium text-background"
        >
          Apply for affiliate access
        </Link>
      </article>
    </PageShell>
  );
}
