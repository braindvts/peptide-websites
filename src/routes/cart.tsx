import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { PageShell } from "@/components/SiteLayout";
import { PaymentMethods } from "@/components/PaymentMethods";
import { getFeaturedPromo } from "@/admin";
import { catalogSearch } from "@/routerLinks";
import { useAuth, useCart } from "@/store";
import { buildWooCartUrl, wooConfigured } from "@/woo";

export const Route = createFileRoute("/cart")({
  component: Cart,
});

function Cart() {
  const featured = getFeaturedPromo();
  const { items, total, count, setQty, remove, clear, promo, discount, applyPromo, removePromo } =
    useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [code, setCode] = useState("");
  const [promoError, setPromoError] = useState("");

  function onApply() {
    if (!code.trim()) return;
    if (applyPromo(code)) {
      setPromoError("");
      setCode("");
    } else {
      setPromoError("That code isn't valid.");
    }
  }

  const grandTotal = total - discount;

  return (
    <PageShell>
      <section className="mx-auto max-w-4xl px-6 pt-32 pb-24">
        <h1 className="font-display text-4xl md:text-5xl">Your cart</h1>
        <p className="mt-3 text-muted-foreground">
          {count === 0 ? "Your cart is empty." : `${count} item${count === 1 ? "" : "s"} in your cart.`}
        </p>

        {items.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-border p-10 text-center">
            <p className="text-sm text-muted-foreground">Nothing here yet.</p>
            <Link
              to="/catalog"
              search={catalogSearch}
              className="mt-5 inline-flex items-center justify-center rounded-full border border-foreground bg-foreground px-6 py-2 text-sm font-medium text-background transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              Browse the catalog
            </Link>
          </div>
        ) : (
          <div className="mt-10 grid gap-10 lg:grid-cols-3">
            {/* Items */}
            <ul className="lg:col-span-2 divide-y divide-border border-y border-border">
              {items.map((item) => (
                <li key={item.slug} className="flex items-center gap-4 py-4">
                  <div className="flex-1">
                    <Link
                      to="/peptide/$slug"
                      params={{ slug: item.slug }}
                      className="font-display text-lg hover:underline underline-offset-4"
                    >
                      {item.name}
                    </Link>
                    <p className="mt-0.5 text-sm text-muted-foreground tabular-nums">
                      ${item.price} each
                    </p>
                  </div>

                  <div className="flex items-center rounded-full border border-border">
                    <button
                      onClick={() => setQty(item.slug, item.qty - 1)}
                      aria-label={`Decrease ${item.name}`}
                      className="flex h-8 w-8 items-center justify-center text-lg transition-colors hover:bg-muted"
                    >
                      −
                    </button>
                    <span className="w-8 text-center text-sm tabular-nums">{item.qty}</span>
                    <button
                      onClick={() => setQty(item.slug, item.qty + 1)}
                      aria-label={`Increase ${item.name}`}
                      className="flex h-8 w-8 items-center justify-center text-lg transition-colors hover:bg-muted"
                    >
                      +
                    </button>
                  </div>

                  <span className="w-20 text-right text-sm font-medium tabular-nums">
                    ${item.price * item.qty}
                  </span>

                  <button
                    onClick={() => remove(item.slug)}
                    aria-label={`Remove ${item.name}`}
                    className="text-muted-foreground transition-colors hover:text-destructive"
                  >
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M3 6h18" />
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                    </svg>
                  </button>
                </li>
              ))}
            </ul>

            {/* Summary */}
            <aside className="lg:col-span-1">
              <div className="rounded-2xl border border-border p-6">
                <h2 className="font-display text-xl">Order summary</h2>

                {/* Promo code */}
                <div className="mt-4">
                  <label htmlFor="promo" className="text-xs uppercase tracking-wide text-muted-foreground">
                    Promo code
                  </label>
                  {promo ? (
                    <div className="mt-2 flex items-center justify-between rounded-lg border border-emerald-600/30 bg-emerald-50 px-3 py-2">
                      <span className="text-sm font-medium text-emerald-700">
                        {promo.code} · {promo.percent}% off
                      </span>
                      <button
                        onClick={() => {
                          removePromo();
                          setCode("");
                        }}
                        className="text-xs text-emerald-700 underline underline-offset-2"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <div className="mt-2 flex gap-2">
                      <input
                        id="promo"
                        value={code}
                        onChange={(e) => {
                          setCode(e.target.value);
                          setPromoError("");
                        }}
                        onKeyDown={(e) => e.key === "Enter" && onApply()}
                        placeholder="Enter code"
                        className="min-w-0 flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm uppercase outline-none transition-colors focus:border-foreground/40 focus:ring-2 focus:ring-ring/30"
                      />
                      <button
                        onClick={onApply}
                        className="shrink-0 rounded-lg border border-foreground px-4 text-sm font-medium transition-colors hover:bg-foreground hover:text-background"
                      >
                        Apply
                      </button>
                    </div>
                  )}
                  {promoError && <p className="mt-1.5 text-xs text-destructive">{promoError}</p>}
                  {!promo && (
                    <p className="mt-1.5 text-[11px] text-muted-foreground">
                      Try {featured.code} for {featured.percent}% off.
                    </p>
                  )}
                </div>

                <dl className="mt-4 space-y-2 border-t border-border pt-4 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Subtotal</dt>
                    <dd className="tabular-nums">${total}</dd>
                  </div>
                  {promo && (
                    <div className="flex justify-between text-emerald-700">
                      <dt>Discount ({promo.percent}%)</dt>
                      <dd className="tabular-nums">−${discount}</dd>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Shipping</dt>
                    <dd className="text-muted-foreground">Calculated at checkout</dd>
                  </div>
                  <div className="mt-3 flex justify-between border-t border-border pt-3 text-base font-medium">
                    <dt>Total</dt>
                    <dd className="tabular-nums">${grandTotal}</dd>
                  </div>
                </dl>

                <button
                  onClick={() => {
                    if (wooConfigured()) {
                      window.location.href = buildWooCartUrl(items);
                      return;
                    }
                    if (!user) navigate({ to: "/login" });
                    else navigate({ to: "/checkout" });
                  }}
                  className="mt-6 w-full rounded-full border border-foreground bg-foreground py-3 text-sm font-medium text-background transition-all hover:-translate-y-0.5 hover:shadow-md"
                >
                  {wooConfigured()
                    ? "Checkout securely →"
                    : user
                      ? "Checkout"
                      : "Log in to checkout"}
                </button>
                <button
                  onClick={clear}
                  className="mt-2 w-full rounded-full border border-border py-2 text-xs text-muted-foreground transition-colors hover:bg-muted"
                >
                  Clear cart
                </button>

                <div className="mt-5">
                  <p className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">We accept</p>
                  <PaymentMethods className="mt-2" />
                </div>
              </div>
            </aside>
          </div>
        )}
      </section>
    </PageShell>
  );
}
