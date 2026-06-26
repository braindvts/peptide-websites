import { Link } from "@tanstack/react-router";
import type { ContentPage } from "@/data/content";
import { PageShell } from "@/components/SiteLayout";

export function StaticContentPage({ content }: { content: ContentPage }) {
  return (
    <PageShell>
      <article className="mx-auto max-w-3xl px-6 pt-32 pb-24">
        <h1 className="font-display text-4xl">{content.title}</h1>
        <p className="mt-3 text-muted-foreground">{content.description}</p>
        <div className="mt-10 space-y-8">
          {content.sections.map((section, i) => (
            <section key={i}>
              {section.heading && (
                <h2 className="font-display text-xl">{section.heading}</h2>
              )}
              <div className={`space-y-3 text-sm leading-relaxed text-foreground/85 ${section.heading ? "mt-3" : ""}`}>
                {section.paragraphs.map((p, j) => (
                  <p key={j}>{p}</p>
                ))}
              </div>
            </section>
          ))}
        </div>
        <Link to="/contact" className="mt-10 inline-block text-sm text-muted-foreground hover:text-foreground">
          Questions? Contact us →
        </Link>
      </article>
    </PageShell>
  );
}
