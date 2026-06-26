import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { PageShell } from "@/components/SiteLayout";
import { AddToCartButton } from "@/components/AddToCartButton";
import { RestockAlert } from "@/components/RestockAlert";
import { StackBuilderButton } from "@/components/StackBuilderButton";
import { StockBadge } from "@/components/StockBadge";
import { PaymentMethods } from "@/components/PaymentMethods";
import { useCart } from "@/store";
import { buildWooBuyUrl, wooConfigured } from "@/woo";
import { peptides, type Peptide } from "@/data/peptides";
import { getLotNumber, getStock } from "@/data/peptideMeta";
import { catalogSearch } from "@/routerLinks";
import { pageHead } from "@/seo";

export const Route = createFileRoute("/peptide/$slug")({
  head: ({ params }) => {
    const p = peptides.find((x) => x.slug === params.slug);
    return pageHead(p?.name ?? "Product", p?.blurb);
  },
  component: PeptideDetail,
});

function MoleculeMark() {
  return (
    <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full text-foreground" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="1.1" opacity="0.3">
        <line x1="50" y1="70" x2="100" y2="50" />
        <line x1="100" y1="50" x2="150" y2="78" />
        <line x1="100" y1="50" x2="108" y2="120" />
        <line x1="108" y1="120" x2="150" y2="78" />
        <line x1="108" y1="120" x2="62" y2="140" />
        <line x1="62" y1="140" x2="50" y2="70" />
      </g>
      <g fill="currentColor">
        <circle cx="50" cy="70" r="5" />
        <circle cx="100" cy="50" r="5.5" />
        <circle cx="150" cy="78" r="5" />
        <circle cx="108" cy="120" r="5.5" />
        <circle cx="62" cy="140" r="5" />
      </g>
    </svg>
  );
}

function PeptideVial({ name, dose, purity }: { name: string; dose: string; purity: string }) {
  return (
    <svg viewBox="0 0 200 300" className="h-full w-full" role="img" aria-label={`${name} vial`}>
      <defs>
        <linearGradient id="vial-cap" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#9ca3af" />
          <stop offset="22%" stopColor="#e5e7eb" />
          <stop offset="50%" stopColor="#6b7280" />
          <stop offset="78%" stopColor="#e5e7eb" />
          <stop offset="100%" stopColor="#9ca3af" />
        </linearGradient>
        <linearGradient id="vial-glass" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#d1d5db" stopOpacity="0.55" />
          <stop offset="30%" stopColor="#ffffff" stopOpacity="0.15" />
          <stop offset="60%" stopColor="#9ca3af" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#6b7280" stopOpacity="0.35" />
        </linearGradient>
        <linearGradient id="vial-powder" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fbfbfa" />
          <stop offset="100%" stopColor="#e7e7e3" />
        </linearGradient>
      </defs>

      {/* Shadow */}
      <ellipse cx="100" cy="288" rx="42" ry="6" fill="#000000" opacity="0.08" />

      {/* Glass body */}
      <path
        d="M71 64 h58 v188 a16 16 0 0 1 -16 16 h-26 a16 16 0 0 1 -16 -16 Z"
        fill="url(#vial-glass)"
        stroke="#9ca3af"
        strokeWidth="1.5"
      />

      {/* Lyophilized powder */}
      <path
        d="M74 214 q26 -10 52 0 v22 a14 14 0 0 1 -14 14 h-24 a14 14 0 0 1 -14 -14 Z"
        fill="url(#vial-powder)"
        stroke="#d4d4d0"
        strokeWidth="0.75"
      />

      {/* Glass highlight */}
      <rect x="78" y="74" width="6" height="150" rx="3" fill="#ffffff" opacity="0.5" />

      {/* Neck */}
      <rect x="80" y="50" width="40" height="16" fill="url(#vial-glass)" stroke="#9ca3af" strokeWidth="1.2" />

      {/* Rubber stopper */}
      <rect x="82" y="40" width="36" height="14" rx="2" fill="#3f3f46" />

      {/* Aluminum crimp cap */}
      <rect x="76" y="20" width="48" height="24" rx="4" fill="url(#vial-cap)" stroke="#6b7280" strokeWidth="0.75" />
      <rect x="76" y="38" width="48" height="6" rx="2" fill="#6b7280" opacity="0.5" />

      {/* Label */}
      <rect x="72" y="120" width="56" height="78" rx="3" fill="#ffffff" stroke="#e5e7eb" strokeWidth="1" />
      <rect x="72" y="120" width="56" height="3" fill="#111827" />
      <text
        x="100"
        y="138"
        textAnchor="middle"
        fontSize="7"
        fontWeight="700"
        fill="#111827"
        textLength="48"
        lengthAdjust="spacingAndGlyphs"
        style={{ fontFamily: "var(--font-display)" }}
      >
        {name}
      </text>
      <line x1="78" y1="144" x2="122" y2="144" stroke="#e5e7eb" strokeWidth="0.75" />
      <text x="100" y="156" textAnchor="middle" fontSize="6" fill="#6b7280" style={{ fontFamily: "var(--font-mono)" }}>
        {dose}
      </text>
      <text x="100" y="166" textAnchor="middle" fontSize="6" fill="#6b7280" style={{ fontFamily: "var(--font-mono)" }}>
        {purity} purity
      </text>
      {/* Barcode */}
      <g fill="#111827">
        {[0, 3, 5, 9, 11, 14, 18, 20, 24, 28, 31, 35, 38].map((dx) => (
          <rect key={dx} x={80 + dx} y={178} width={dx % 2 === 0 ? 1.4 : 0.8} height="12" />
        ))}
      </g>
    </svg>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-border py-2.5 last:border-b-0">
      <dt className="text-xs uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className="text-right text-sm font-medium break-words">{value}</dd>
    </div>
  );
}

function StackCard({ p }: { p: Peptide }) {
  return (
    <div className="group relative flex flex-col rounded-xl border border-border bg-card p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-md">
      <Link to="/peptide/$slug" params={{ slug: p.slug }} className="absolute inset-0 z-0" aria-label={p.name} />
      <div className="flex items-start justify-between gap-2">
        <h4 className="font-display text-base leading-tight">{p.name}</h4>
        <span className="shrink-0 text-sm font-medium tabular-nums">${p.price}</span>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">{p.category}</p>
      <p className="mt-2 line-clamp-2 text-xs text-foreground/70">{p.blurb}</p>
      <div className="relative z-10 mt-3">
        <AddToCartButton
          variant="outline"
          product={{ slug: p.slug, name: p.name, price: p.price }}
        />
      </div>
    </div>
  );
}

function PeptideDetail() {
  const { slug } = Route.useParams();
  const navigate = useNavigate();
  const { add } = useCart();
  const peptide = peptides.find((p) => p.slug === slug);

  if (!peptide) {
    return (
      <PageShell>
        <section className="mx-auto max-w-3xl px-6 pt-32 pb-24">
          <h1 className="font-display text-3xl">Compound not found</h1>
          <p className="mt-3 text-muted-foreground">
            We couldn't find that product. It may have been renamed or removed.
          </p>
          <Link
            to="/catalog"
            search={catalogSearch}
            className="mt-6 inline-flex text-sm underline underline-offset-4 hover:text-muted-foreground"
          >
            ← Back to catalog
          </Link>
        </section>
      </PageShell>
    );
  }

  const appearance = peptide.appearance ?? "White to off-white lyophilized powder";
  const storage = peptide.storage ?? "Store lyophilized at -20°C; reconstituted at 2–8°C";
  const solubility = peptide.solubility ?? "Soluble in bacteriostatic water";
  const source =
    peptide.source ??
    "Synthesized and lyophilized in a cGMP-aligned facility, then independently verified by a third-party analytical lab.";

  const stacks = (peptide.stackWith ?? [])
    .map((s) => peptides.find((p) => p.slug === s))
    .filter((p): p is Peptide => Boolean(p));

  const compound: [string, string][] = [
    ["Molecular weight", peptide.molecularWeight ?? "—"],
    ["CAS number", peptide.casNumber ?? "Research compound"],
    ["Sequence", peptide.sequence],
    ["Appearance", appearance],
    ["Solubility", solubility],
    ["Storage", storage],
  ];

  const coa: [string, string][] = [
    ["Lot number", getLotNumber(peptide.slug)],
    ["Test date", "Current lot — within 90 days"],
    ["Test methods", "RP-HPLC · LC-MS"],
    ["Purity (HPLC)", peptide.purity],
    ["Endotoxin (LAL)", "< 0.5 EU/mg"],
    ["Identity (MS)", "Confirmed"],
  ];

  const stock = getStock(peptide.slug);
  const lot = getLotNumber(peptide.slug);

  return (
    <PageShell>
      <section className="mx-auto max-w-4xl px-6 pt-32 pb-24">
        <Link
          to="/catalog"
          search={catalogSearch}
          className="inline-flex text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          ← Back to catalog
        </Link>

        <div className="mt-8 grid gap-10 md:grid-cols-2">
          {/* Visual */}
          <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-border bg-muted/40">
            <MoleculeMark />
            <span className="absolute bottom-4 left-4 rounded-full border border-border bg-background/80 px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground backdrop-blur">
              {peptide.category}
            </span>
          </div>

          {/* Details */}
          <div className="flex flex-col">
            <div className="flex items-start justify-between gap-3">
              <h1 className="font-display text-3xl md:text-4xl">{peptide.name}</h1>
            </div>
            <div className="mt-2 flex items-center gap-2">
              <StockBadge stock={stock} />
              <Link to="/batch" className="text-xs text-muted-foreground hover:text-foreground underline-offset-4 hover:underline">
                Lot {lot}
              </Link>
            </div>
            <p className="mt-2 font-mono text-sm text-muted-foreground">{peptide.sequence}</p>

            <p className="mt-6 text-base leading-relaxed text-foreground/80">{peptide.blurb}</p>

            <dl className="mt-8 grid grid-cols-2 gap-4 border-t border-border pt-6 text-sm">
              <div>
                <dt className="text-xs uppercase tracking-wide text-muted-foreground">Dose</dt>
                <dd className="mt-1 font-medium">{peptide.dose}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-muted-foreground">Purity</dt>
                <dd className="mt-1 font-medium">{peptide.purity}</dd>
              </div>
            </dl>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
              <span className="font-display text-3xl tabular-nums">${peptide.price}</span>
              <div className="flex flex-wrap items-center gap-3">
                {stock !== "out_of_stock" && (
                  <>
                    <AddToCartButton
                      variant="outline"
                      product={{ slug: peptide.slug, name: peptide.name, price: peptide.price }}
                    />
                    <button
                      onClick={() => {
                        if (wooConfigured()) {
                          window.location.href = buildWooBuyUrl(peptide.slug);
                          return;
                        }
                        add({ slug: peptide.slug, name: peptide.name, price: peptide.price });
                        navigate({ to: "/cart" });
                      }}
                      className="inline-flex items-center justify-center rounded-full border border-foreground bg-foreground px-6 py-2 text-sm font-medium text-background shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md"
                    >
                      Buy
                    </button>
                  </>
                )}
              </div>
            </div>

            {stock === "out_of_stock" && (
              <div className="mt-6 rounded-xl border border-border bg-muted/30 p-4">
                <p className="text-sm font-medium">Out of stock</p>
                <RestockAlert slug={peptide.slug} productName={peptide.name} />
              </div>
            )}

            {stacks.length > 0 && (
              <div className="mt-4">
                <StackBuilderButton slug={peptide.slug} stackWith={peptide.stackWith} />
              </div>
            )}

            {/* Payments */}
            <div className="mt-6 rounded-xl border border-border bg-muted/30 p-4">
              <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Payments we accept</p>
              <PaymentMethods className="mt-3" />
              <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <rect x="4" y="11" width="16" height="9" rx="2" />
                  <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                </svg>
                Secure encrypted checkout
              </p>
            </div>
          </div>
        </div>

        {/* Product picture */}
        <div className="mt-16">
          <h2 className="font-display text-2xl">Product</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Supplied as lyophilized powder in a sealed, crimp-capped glass vial.
          </p>
          <div className="mt-6 flex items-center justify-center rounded-2xl border border-border bg-gradient-to-b from-muted/40 to-background p-8">
            <div className="aspect-[2/3] w-48 max-w-full">
              <PeptideVial name={peptide.name} dose={peptide.dose} purity={peptide.purity} />
            </div>
          </div>
        </div>

        {/* Info grid: Certificate + Compound */}
        <div className="mt-16 grid gap-8 md:grid-cols-2">
          {/* Purity certificate */}
          <div className="rounded-2xl border border-border p-6">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-xl">Certificate of Analysis</h2>
              <span className="rounded-full border border-emerald-600/30 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
                Verified
              </span>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              Third-party tested. A COA is issued for every lot.
            </p>
            <dl className="mt-4">
              {coa.map(([k, v]) => (
                <InfoRow key={k} label={k} value={v} />
              ))}
            </dl>
            <Link
              to="/coa/$lot"
              params={{ lot }}
              className="mt-5 inline-flex items-center gap-2 rounded-full border border-foreground px-4 py-2 text-sm font-medium transition-all duration-300 hover:bg-foreground hover:text-background"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 3v12" />
                <path d="m7 12 5 5 5-5" />
                <path d="M5 21h14" />
              </svg>
              View / download COA
            </Link>
          </div>

          {/* Compound info */}
          <div className="rounded-2xl border border-border p-6">
            <h2 className="font-display text-xl">Compound information</h2>
            <p className="mt-1 text-sm text-muted-foreground">Specifications for this research compound.</p>
            <dl className="mt-4">
              {compound.map(([k, v]) => (
                <InfoRow key={k} label={k} value={v} />
              ))}
            </dl>
          </div>
        </div>

        {/* Source */}
        <div className="mt-8 rounded-2xl border border-border bg-muted/30 p-6">
          <h2 className="font-display text-xl">Source &amp; manufacturing</h2>
          <p className="mt-2 text-sm leading-relaxed text-foreground/80">{source}</p>
          <div className="mt-4 flex flex-wrap gap-2 text-xs">
            {["Third-party tested", "HPLC verified", "Cold-chain shipped", "Lot-traceable"].map((tag) => (
              <span key={tag} className="rounded-full border border-border bg-card px-3 py-1 text-muted-foreground">
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* Stacks well with */}
        {stacks.length > 0 && (
          <div className="mt-16">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="font-display text-2xl">Stacks well with</h2>
              <Link to="/catalog" search={catalogSearch} className="text-sm text-muted-foreground hover:text-foreground">
                View all →
              </Link>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              Researchers studying {peptide.name} often pair it with these compounds.
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {stacks.map((p) => (
                <StackCard key={p.slug} p={p} />
              ))}
            </div>
          </div>
        )}
      </section>
    </PageShell>
  );
}
