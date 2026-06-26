import { useMemo, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { PageShell } from "@/components/SiteLayout";
import { AddToCartButton } from "@/components/AddToCartButton";
import { StockBadge } from "@/components/StockBadge";
import { peptides } from "@/data/peptides";
import { getStock } from "@/data/peptideMeta";
import { pageHead } from "@/seo";
type CatalogSearch = { q?: string };

export const Route = createFileRoute("/catalog")({
  validateSearch: (search: Record<string, unknown>): CatalogSearch => ({
    q: typeof search.q === "string" ? search.q : "",
  }),
  head: () => pageHead("Catalog", "Browse research-grade peptides with COA per lot."),
  component: Catalog,
});
function MoleculeMark() {
  return (
    <div className="relative h-36 w-full overflow-hidden rounded-xl border border-border bg-muted/40">
      <svg
        viewBox="0 0 200 144"
        className="absolute inset-0 h-full w-full text-foreground"
        aria-hidden="true"
      >
        <g stroke="currentColor" strokeWidth="1" opacity="0.35">
          <line x1="40" y1="50" x2="80" y2="36" />
          <line x1="80" y1="36" x2="118" y2="58" />
          <line x1="118" y1="58" x2="158" y2="44" />
          <line x1="80" y1="36" x2="92" y2="92" />
          <line x1="92" y1="92" x2="138" y2="104" />
          <line x1="118" y1="58" x2="92" y2="92" />
        </g>
        <g fill="currentColor">
          <circle cx="40" cy="50" r="3.5" />
          <circle cx="80" cy="36" r="4" />
          <circle cx="118" cy="58" r="4" />
          <circle cx="158" cy="44" r="3.5" />
          <circle cx="92" cy="92" r="4" />
          <circle cx="138" cy="104" r="3.5" />
        </g>
      </svg>
    </div>
  );
}

function Catalog() {
  const { q = "" } = Route.useSearch();
  const navigate = useNavigate({ from: "/catalog" });
  const [query, setQuery] = useState(q ?? "");

  function onChange(value: string) {
    setQuery(value);
    navigate({ search: { q: value }, replace: true });
  }

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return peptides;
    return peptides.filter((p) =>
      [p.name, p.category, p.sequence, p.blurb].some((f) => f.toLowerCase().includes(term)),
    );
  }, [query]);

  return (
    <PageShell>
      <section className="mx-auto max-w-3xl px-6 pt-32 pb-8">
        <h1 className="font-display text-4xl md:text-5xl">Catalog</h1>
        <p className="mt-4 text-muted-foreground">{peptides.length} compounds. ≥99% purity. COA per lot.</p>

        <div className="relative mt-8">
          <svg
            viewBox="0 0 24 24"
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Search peptides by name, category, or sequence…"
            aria-label="Search peptides"
            className="w-full rounded-full border border-border bg-background py-3 pl-11 pr-4 text-sm outline-none transition-colors focus:border-foreground/40 focus:ring-2 focus:ring-ring/30"
          />
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 pb-24">
        {filtered.length === 0 ? (
          <p className="py-16 text-center text-sm text-muted-foreground">
            No peptides match “{query}”. Try a different search.
          </p>
        ) : (
        <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => (
            <li
              key={p.slug}
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card p-4 transition-all duration-300 ease-out hover:-translate-y-1 hover:border-foreground/30 hover:shadow-lg"
            >
              <MoleculeMark />

              <div className="mt-4 flex flex-1 flex-col">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-display text-lg leading-tight">
                    <Link
                      to="/peptide/$slug"
                      params={{ slug: p.slug }}
                      className="after:absolute after:inset-0 after:content-[''] hover:underline underline-offset-4"
                    >
                      {p.name}
                    </Link>
                  </h3>
                  <StockBadge stock={getStock(p.slug)} />
                </div>
                <p className="mt-1 font-mono text-xs text-muted-foreground">{p.sequence}</p>
                <p className="mt-1 text-[11px] text-muted-foreground">{p.category}</p>
                <div className="mt-3 flex gap-4 text-xs text-muted-foreground">
                  <span>{p.dose}</span>
                  <span className="text-border">|</span>
                  <span>{p.purity}</span>
                </div>

                <p className="mt-3 line-clamp-3 text-sm text-foreground/75">{p.blurb}</p>

                <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
                  <span className="text-lg font-medium tabular-nums">${p.price}</span>
                  {getStock(p.slug) === "out_of_stock" ? (
                    <span className="relative z-10 text-xs text-muted-foreground">Out of stock</span>
                  ) : (
                    <AddToCartButton
                      className="relative z-10"
                      product={{ slug: p.slug, name: p.name, price: p.price }}
                    />
                  )}
                </div>              </div>
            </li>
          ))}
        </ul>
        )}
      </section>
    </PageShell>
  );
}
