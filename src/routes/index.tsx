import { useEffect, useRef, useState, type ReactNode } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/SiteLayout";
import { HeroBackgroundAnimation } from "@/components/HeroBackgroundAnimation";
import { PeptideChainAnimation } from "@/components/PeptideChainAnimation";
import { peptides } from "@/data/peptides";
import { getFeaturedPromo } from "@/admin";
import { catalogSearch } from "@/routerLinks";
import { Testimonials } from "@/components/Testimonials";
import { NewsletterSignup } from "@/components/NewsletterSignup";
import { pageHead, SITE } from "@/seo";

function PromoBanner() {
  const featured = getFeaturedPromo();
  const [copied, setCopied] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function copyCode() {
    const text = featured.code;
    let ok = false;

    try {
      if (window.isSecureContext && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        ok = true;
      }
    } catch {
      ok = false;
    }

    if (!ok) {
      const input = inputRef.current;
      if (input) {
        input.focus();
        input.select();
        input.setSelectionRange(0, text.length);
        try {
          ok = document.execCommand("copy");
        } catch {
          ok = false;
        }
      }
    }

    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } else if (inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }

  return (
    <Reveal>
      <div className="mx-auto max-w-3xl px-6 py-10">
        <div className="flex flex-col items-center gap-5 rounded-2xl border border-border bg-muted/40 px-6 py-8 text-center sm:flex-row sm:justify-between sm:text-left">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Limited offer</p>
            <p className="mt-2 font-display text-xl sm:text-2xl">
              Get {featured.percent}% off your first order
            </p>
            <p className="mt-1 text-sm text-muted-foreground">Use this code at checkout</p>
          </div>

          <div className="flex w-full flex-col items-stretch gap-2 sm:w-auto sm:items-end">
            <div className="flex w-full overflow-hidden rounded-xl border border-foreground bg-background sm:w-auto">
              <input
                ref={inputRef}
                readOnly
                value={featured.code}
                aria-label="Promo code"
                onClick={(e) => e.currentTarget.select()}
                onFocus={(e) => e.currentTarget.select()}
                className="min-h-12 min-w-0 flex-1 touch-manipulation bg-transparent px-4 py-3.5 text-center font-mono text-base font-semibold tracking-widest outline-none sm:text-left"
              />
              <button
                type="button"
                onClick={copyCode}
                className="shrink-0 touch-manipulation border-l border-border px-5 py-3.5 text-sm font-medium transition-colors active:bg-muted"
              >
                {copied ? "Copied!" : "Copy"}
              </button>
            </div>
            <p className="text-center text-[11px] text-muted-foreground sm:text-right">
              Tap the code to select · then Copy
            </p>
          </div>
        </div>
      </div>
    </Reveal>
  );
}

/** Animates its children in when scrolled into view. */
function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`reveal ${visible ? "reveal-in" : ""} ${className}`}
    >
      {children}
    </div>
  );
}

const TRUST = [
  "≥99% Purity",
  "Third-Party COA",
  "HPLC Verified",
  "LC-MS Confirmed",
  "Cold-Chain Shipped",
  "Lot-Traceable",
  "Endotoxin Tested",
];

const STATS: [string, string][] = [
  ["≥99%", "Average purity"],
  ["4×", "Tests per lot"],
  ["100%", "COA coverage"],
  ["24h", "Cold-chain dispatch"],
];

export const Route = createFileRoute("/")({
  head: () => pageHead(SITE.name, SITE.description),
  component: Index,
});

function Index() {
  const featured = peptides.slice(0, 4);
  return (
    <PageShell>
      <section className="relative overflow-hidden">
        <HeroBackgroundAnimation />
        <div className="relative mx-auto max-w-3xl px-6 pt-32 pb-20">
          <p
            className="animate-fade-up text-xs uppercase tracking-[0.2em] text-muted-foreground"
            style={{ animationDelay: "0ms" }}
          >
            Welcome to
          </p>
          <h1
            className="animate-fade-up mt-3 font-display text-6xl leading-[1.02] md:text-7xl"
            style={{ animationDelay: "100ms" }}
          >
            <span className="gradient-text">Pulse Labs</span>
          </h1>
          <p
            className="animate-fade-up mt-6 max-w-xl text-lg text-muted-foreground"
            style={{ animationDelay: "220ms" }}
          >
            Research-grade peptides synthesized in-house, HPLC verified, and shipped cold with a
            certificate of analysis on every vial. Built for the labs that don't compromise.
          </p>
          <div
            className="animate-fade-up mt-8 flex flex-wrap gap-3"
            style={{ animationDelay: "340ms" }}
          >
            <Link
              to="/catalog"
              search={catalogSearch}
              className="group inline-flex items-center gap-2 rounded-full border border-foreground bg-foreground px-6 py-2.5 text-sm font-medium text-background shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg"
            >
              Browse catalog
              <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
            </Link>
            <Link
              to="/science"
              className="inline-flex items-center gap-2 rounded-full border border-border px-6 py-2.5 text-sm font-medium transition-all duration-300 hover:-translate-y-0.5 hover:bg-muted"
            >
              How we test
            </Link>
          </div>

          <div
            className="animate-fade-up mt-16 transition-transform duration-500 hover:scale-[1.01]"
            style={{ animationDelay: "460ms" }}
          >
            <PeptideChainAnimation />
          </div>
        </div>

        {/* Scrolling trust marquee */}
        <div className="border-y border-border bg-muted/30 py-4">
          <div className="marquee">
            <div className="marquee-track">
              {[...TRUST, ...TRUST].map((t, i) => (
                <span
                  key={i}
                  className="mx-6 flex items-center gap-2 whitespace-nowrap text-sm text-muted-foreground"
                >
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-foreground/50" />
                  {t}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="mx-auto max-w-5xl px-6 py-16">
        <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
          {STATS.map(([value, label], i) => (
            <Reveal key={label} delay={i * 90}>
              <div className="rounded-2xl border border-border p-6 text-center transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
                <div className="font-display text-4xl tabular-nums">{value}</div>
                <div className="mt-2 text-xs uppercase tracking-wide text-muted-foreground">{label}</div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <PromoBanner />

      <section className="mx-auto max-w-3xl border-t border-border px-6 py-16">
        <Reveal>
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-2xl">Featured</h2>
            <Link to="/catalog" search={catalogSearch} className="text-sm text-muted-foreground hover:text-foreground">
              All →
            </Link>
          </div>
        </Reveal>
        <ul className="mt-8 divide-y divide-border">
          {featured.map((p, i) => (
            <Reveal key={p.slug} delay={i * 80}>
              <li>
                <Link
                  to="/peptide/$slug"
                  params={{ slug: p.slug }}
                  className="group grid grid-cols-12 items-baseline gap-4 py-5 transition-all duration-300 hover:bg-muted/40 hover:px-3 rounded-lg"
                >
                  <span className="col-span-5 font-display text-lg transition-transform duration-300 group-hover:translate-x-1">
                    {p.name}
                  </span>
                  <span className="col-span-4 text-sm text-muted-foreground">
                    {p.dose} · {p.purity}
                  </span>
                  <span className="col-span-3 flex items-center justify-end gap-2 text-right text-sm">
                    ${p.price}
                    <span className="opacity-0 transition-all duration-300 group-hover:translate-x-1 group-hover:opacity-100">
                      →
                    </span>
                  </span>
                </Link>
              </li>
            </Reveal>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-3xl border-t border-border px-6 py-16">
        <Reveal>
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-2xl">Tested four ways.</h2>
            <Link to="/testing" className="text-sm text-muted-foreground hover:text-foreground">
              Testing & quality →
            </Link>
          </div>
          <p className="mt-4 max-w-xl text-sm text-muted-foreground">
            HPLC, mass spec, endotoxin, and sterility checks on every lot. See the full protocol on our{" "}
            <Link to="/science" className="underline underline-offset-4 hover:text-foreground">
              Science
            </Link>{" "}
            page.
          </p>
        </Reveal>
      </section>

      <Testimonials />

      <section className="mx-auto max-w-3xl px-6 pb-16">
        <NewsletterSignup />
      </section>
    </PageShell>
  );
}
