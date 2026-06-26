import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/SiteLayout";
import { peptides } from "@/data/peptides";
import { findSlugByLot, getLotNumber } from "@/data/peptideMeta";
import { pageHead } from "@/seo";

export const Route = createFileRoute("/batch")({
  head: () => pageHead("Batch lookup", "Look up COA and purity by lot number."),
  component: BatchLookup,
});

function BatchLookup() {
  const [lot, setLot] = useState("");
  const [slug, setSlug] = useState<string | null | undefined>(undefined);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSlug(findSlugByLot(lot) ?? null);
  }

  const peptide = slug ? peptides.find((p) => p.slug === slug) : undefined;

  return (
    <PageShell>
      <section className="mx-auto max-w-lg px-6 pt-32 pb-24">
        <h1 className="font-display text-4xl">Batch lookup</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Enter the lot number from your vial label to view the certificate of analysis.
        </p>

        <form onSubmit={onSubmit} className="mt-8 flex gap-2">
          <input
            required
            value={lot}
            onChange={(e) => {
              setLot(e.target.value.toUpperCase());
              setSlug(undefined);
            }}
            placeholder="PL-1234-RET"
            className="min-h-11 flex-1 rounded-lg border border-border bg-background px-3 font-mono text-sm outline-none"
          />
          <button type="submit" className="rounded-full border border-foreground px-5 text-sm font-medium">
            Lookup
          </button>
        </form>

        {slug === null && <p className="mt-4 text-sm text-destructive">Lot not found.</p>}

        {peptide && (
          <div className="mt-8 rounded-2xl border border-border p-6">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Matched product</p>
            <p className="mt-1 font-display text-xl">{peptide.name}</p>
            <p className="mt-2 text-sm text-muted-foreground">Purity: {peptide.purity}</p>
            <Link
              to="/coa/$lot"
              params={{ lot: getLotNumber(peptide.slug) }}
              className="mt-4 inline-flex rounded-full border border-foreground px-4 py-2 text-sm font-medium hover:bg-foreground hover:text-background"
            >
              View COA
            </Link>
          </div>
        )}

        <p className="mt-8 text-xs text-muted-foreground">
          Example lots are on each product page under Certificate of Analysis.
        </p>
      </section>
    </PageShell>
  );
}
