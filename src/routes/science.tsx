import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/SiteLayout";

export const Route = createFileRoute("/science")({
  component: Science,
});

const steps = [
  { n: "01", t: "Solid-phase synthesis", d: "Fmoc chemistry on automated synthesizers under inert atmosphere." },
  { n: "02", t: "Cleavage & purification", d: "TFA cleavage followed by preparative reverse-phase HPLC." },
  { n: "03", t: "Identity & purity", d: "Analytical HPLC and LC-MS verify sequence, mass, and ≥99% purity." },
  { n: "04", t: "Safety screening", d: "LAL endotoxin assay and USP <71> sterility per lot." },
  { n: "05", t: "Lyophilization", d: "Freeze-dried in Type I borosilicate vials under nitrogen." },
  { n: "06", t: "Cold-chain release", d: "Stored at -20C and shipped with phase-change packaging." },
];

function Science() {
  return (
    <PageShell>
      <section className="mx-auto max-w-3xl px-6 pt-32 pb-12">
        <h1 className="font-display text-4xl md:text-5xl">The protocol.</h1>
        <p className="mt-4 max-w-xl text-muted-foreground">
          Six measurable steps between flask and vial. Documented per batch.
        </p>
      </section>

      <section className="mx-auto max-w-3xl px-6 pb-16">
        <ol className="divide-y divide-border border-t border-border">
          {steps.map((s) => (
            <li key={s.n} className="grid grid-cols-12 gap-4 py-6">
              <span className="col-span-2 text-sm text-muted-foreground">{s.n}</span>
              <div className="col-span-10">
                <h3 className="font-display text-lg">{s.t}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{s.d}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-3xl border-t border-border px-6 py-16">
        <h2 className="font-display text-2xl">Tested four ways.</h2>
        <p className="mt-2 max-w-xl text-sm text-muted-foreground">
          Every batch is verified across four independent analyses before release.
        </p>
        <dl className="mt-8 grid gap-6 sm:grid-cols-2">
          {[
            ["HPLC", "Chromatography on every batch."],
            ["Mass Spec", "LC-MS weight verification."],
            ["Endotoxin", "LAL below 0.5 EU/mg."],
            ["Sterility", "USP <71> conformance."],
          ].map(([k, v]) => (
            <div key={k} className="border-t border-border pt-4">
              <dt className="text-sm font-medium">{k}</dt>
              <dd className="mt-1 text-sm text-muted-foreground">{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mx-auto max-w-3xl border-t border-border px-6 py-16">
        <dl className="grid gap-8 sm:grid-cols-3">
          {[
            { k: "≥99%", v: "Median purity" },
            { k: "<0.5", v: "EU/mg endotoxin" },
            { k: "100%", v: "Lots with COA" },
          ].map((m) => (
            <div key={m.k}>
              <dt className="font-display text-3xl">{m.k}</dt>
              <dd className="mt-2 text-sm text-muted-foreground">{m.v}</dd>
            </div>
          ))}
        </dl>
      </section>
    </PageShell>
  );
}
