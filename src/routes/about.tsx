import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/SiteLayout";

export const Route = createFileRoute("/about")({
  component: About,
});

function About() {
  return (
    <PageShell>
      <section className="mx-auto max-w-3xl px-6 pt-32 pb-16">
        <h1 className="font-display text-4xl leading-[1.1] md:text-5xl">
          Built by chemists, for researchers.
        </h1>
        <div className="mt-10 space-y-5 text-base text-foreground/85">
          <p>
            Pulse Labs started in 2026 after our founders — two organic chemists working in
            academic labs — kept receiving research peptides with inconsistent purity and
            missing analytical data. The fix wasn't another reseller. It was building the
            lab themselves.
          </p>
          <p>
            Today, every compound we ship is synthesized, purified, and verified under one
            roof. We publish a COA with every order, store under cold chain, and answer
            technical questions from a real chemist — not a sales rep.
          </p>
          <p>
            We supply universities, biotech startups, and independent researchers across
            North America and Europe.
          </p>
        </div>

        <dl className="mt-16 grid gap-8 border-t border-border pt-10 sm:grid-cols-3">
          {[
            { k: "2026", v: "Founded" },
            { k: "2", v: "Team members" },
            { k: "1,400+", v: "Labs served" },
          ].map((s) => (
            <div key={s.k}>
              <dt className="font-display text-3xl">{s.k}</dt>
              <dd className="mt-2 text-sm text-muted-foreground">{s.v}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-16 border-t border-border pt-10">
          <h2 className="font-display text-2xl">Talk to a chemist.</h2>
          <p className="mt-2 text-sm text-muted-foreground">Bulk pricing, custom synthesis, or technical questions.</p>
          <Link to="/contact" className="mt-4 inline-flex text-sm underline underline-offset-4 hover:text-muted-foreground">
            Get in touch →
          </Link>
        </div>
      </section>
    </PageShell>
  );
}
