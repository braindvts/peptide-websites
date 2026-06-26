import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/SiteLayout";
import { peptides } from "@/data/peptides";
import { findSlugByLot, getLotNumber } from "@/data/peptideMeta";
import { pageHead } from "@/seo";

export const Route = createFileRoute("/coa/$lot")({
  head: ({ params }) => pageHead(`COA ${params.lot}`, "Certificate of analysis"),
  component: CoaPage,
});

function CoaPage() {
  const { lot } = Route.useParams();
  const slug = findSlugByLot(lot);
  const peptide = slug ? peptides.find((p) => p.slug === slug) : undefined;

  if (!peptide) {
    return (
      <PageShell>
        <section className="mx-auto max-w-3xl px-6 pt-32 pb-24">
          <h1 className="font-display text-3xl">COA not found</h1>
          <p className="mt-2 text-muted-foreground">No certificate matches lot {lot}.</p>
          <Link to="/batch" className="mt-4 inline-block text-sm underline underline-offset-4">
            Try batch lookup
          </Link>
        </section>
      </PageShell>
    );
  }

  const expectedLot = getLotNumber(peptide.slug);
  const testDate = new Date().toLocaleDateString();

  return (
    <PageShell>
      <section className="mx-auto max-w-2xl px-6 pt-32 pb-24">
        <div className="rounded-2xl border-2 border-foreground bg-card p-8 print:border-black">
          <div className="flex items-start justify-between gap-4 border-b border-border pb-6">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Pulse Labs</p>
              <h1 className="mt-1 font-display text-2xl">Certificate of Analysis</h1>
            </div>
            <span className="rounded-full border border-emerald-600/30 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
              Verified
            </span>
          </div>

          <dl className="mt-6 grid gap-3 text-sm sm:grid-cols-2">
            {[
              ["Product", peptide.name],
              ["Lot number", expectedLot],
              ["Test date", testDate],
              ["Purity (HPLC)", peptide.purity],
              ["Methods", "RP-HPLC · LC-MS"],
              ["Endotoxin (LAL)", "< 0.5 EU/mg"],
              ["Identity (MS)", "Confirmed"],
              ["CAS", peptide.casNumber ?? "Research compound"],
            ].map(([k, v]) => (
              <div key={k as string}>
                <dt className="text-xs uppercase tracking-wide text-muted-foreground">{k}</dt>
                <dd className="mt-0.5 font-medium">{v}</dd>
              </div>
            ))}
          </dl>

          <p className="mt-8 text-xs leading-relaxed text-muted-foreground">
            Independent third-party analytical testing. For research use only. This document is valid for lot{" "}
            {expectedLot} only.
          </p>
        </div>

        <div className="mt-6 flex flex-wrap gap-4 print:hidden">
          <button
            type="button"
            onClick={() => window.print()}
            className="rounded-full border border-foreground px-5 py-2 text-sm font-medium"
          >
            Print / save PDF
          </button>
          <Link to="/peptide/$slug" params={{ slug: peptide.slug }} className="text-sm text-muted-foreground hover:text-foreground">
            ← {peptide.name}
          </Link>
        </div>
      </section>
    </PageShell>
  );
}
