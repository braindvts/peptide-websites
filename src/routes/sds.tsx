import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/SiteLayout";
import { peptides } from "@/data/peptides";

export const Route = createFileRoute("/sds")({
  component: SdsLibrary,
});

function SdsLibrary() {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return peptides;
    return peptides.filter((p) =>
      [p.name, p.category, p.casNumber ?? ""].some((f) => f.toLowerCase().includes(term)),
    );
  }, [query]);

  return (
    <PageShell>
      <section className="mx-auto max-w-3xl px-6 pt-32 pb-8">
        <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Safety</p>
        <h1 className="mt-3 font-display text-4xl md:text-5xl">SDS Library</h1>
        <p className="mt-4 text-muted-foreground">
          Safety Data Sheets for every research compound we supply. Each SDS covers hazard
          identification, handling, storage, and first-aid guidance for laboratory use.
        </p>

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
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search safety data sheets…"
            aria-label="Search SDS"
            className="w-full rounded-full border border-border bg-background py-3 pl-11 pr-4 text-sm outline-none transition-colors focus:border-foreground/40 focus:ring-2 focus:ring-ring/30"
          />
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-6 pb-24">
        {filtered.length === 0 ? (
          <p className="py-16 text-center text-sm text-muted-foreground">
            No data sheets match “{query}”.
          </p>
        ) : (
          <ul className="divide-y divide-border border-t border-border">
            {filtered.map((p) => (
              <li key={p.slug} className="flex items-center justify-between gap-4 py-5">
                <div className="flex items-center gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border text-muted-foreground">
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <path d="M14 2v6h6" />
                      <path d="M9 13h6M9 17h6" />
                    </svg>
                  </span>
                  <div>
                    <h3 className="font-display text-base leading-tight">{p.name}</h3>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {p.category} · CAS {p.casNumber ?? "research compound"}
                    </p>
                  </div>
                </div>
                <a
                  href={`/sds/${p.slug}.pdf`}
                  onClick={(e) => {
                    e.preventDefault();
                    window.alert(
                      `SDS for ${p.name}\n\nHazard: For research use only. Not a finished drug. Handle with standard laboratory PPE (gloves, eye protection).\nStorage: ${p.storage ?? "Store lyophilized at -20°C, protect from light."}\nFirst aid: On contact, rinse with water; seek medical advice if irritation persists.\n\n(Demo SDS — wire up your real PDF at /sds/${p.slug}.pdf)`,
                    );
                  }}
                  className="inline-flex shrink-0 items-center gap-2 rounded-full border border-foreground px-4 py-2 text-xs font-medium transition-all duration-300 hover:bg-foreground hover:text-background"
                >
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 3v12" />
                    <path d="m7 12 5 5 5-5" />
                    <path d="M5 21h14" />
                  </svg>
                  View SDS
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>
    </PageShell>
  );
}
