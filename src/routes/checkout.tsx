import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { catalogSearch } from "@/routerLinks";
import { PageShell } from "@/components/SiteLayout";
import { PaymentMethods } from "@/components/PaymentMethods";
import { TrustBar } from "@/components/TrustBar";
import { recordAffiliateSale } from "@/affiliate";
import { saveOrder, type Order } from "@/admin";
import { sendNewOrderEmails } from "@/email";
import { useAuth, useCart } from "@/store";

export const Route = createFileRoute("/checkout")({
  component: Checkout,
});

type ShippingOption = {
  id: string;
  label: string;
  detail: string;
  price: number;
};

const SHIPPING_OPTIONS: ShippingOption[] = [
  { id: "standard", label: "Standard shipping", detail: "5–7 business days", price: 9 },
  { id: "two-day", label: "Two-day shipping", detail: "2 business days", price: 19 },
  { id: "overnight", label: "Overnight shipping", detail: "Next business day", price: 39 },
];

function Field({
  label,
  value,
  onChange,
  type = "text",
  required = true,
  placeholder = "",
  className = "",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  required?: boolean;
  placeholder?: string;
  className?: string;
}) {
  return (
    <label className={`flex flex-col gap-1.5 ${className}`}>
      <span className="text-xs uppercase tracking-wide text-muted-foreground">{label}</span>
      <input
        type={type}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none transition-colors focus:border-foreground/40 focus:ring-2 focus:ring-ring/30"
      />
    </label>
  );
}

function Checkout() {
  const { items, total, discount, promo, count, clear } = useCart();
  const { user } = useAuth();

  const [email, setEmail] = useState(user?.email ?? "");
  const [fullName, setFullName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState("");
  const [address1, setAddress1] = useState("");
  const [address2, setAddress2] = useState("");
  const [city, setCity] = useState("");
  const [stateRegion, setStateRegion] = useState("");
  const [zip, setZip] = useState("");
  const [country, setCountry] = useState("United States");
  const [shipping, setShipping] = useState(SHIPPING_OPTIONS[0].id);

  const [placed, setPlaced] = useState<{ orderId: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const shippingOption =
    SHIPPING_OPTIONS.find((o) => o.id === shipping) ?? SHIPPING_OPTIONS[0];
  const grandTotal = total - discount + shippingOption.price;

  async function placeOrder(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setSubmitError("");

    const orderId = `PL-${Date.now().toString().slice(-8)}`;
    const affiliate = recordAffiliateSale(orderId, grandTotal);

    const order: Order = {
      orderId,
      date: new Date().toISOString(),
      email,
      fullName,
      phone,
      address1,
      address2,
      city,
      stateRegion,
      zip,
      country,
      shippingId: shippingOption.id,
      shippingLabel: shippingOption.label,
      shippingPrice: shippingOption.price,
      items: items.map((i) => ({
        slug: i.slug,
        name: i.name,
        price: i.price,
        qty: i.qty,
      })),
      subtotal: total,
      discount,
      promoCode: promo?.code ?? null,
      grandTotal,
      status: "new",
      trackingNumber: null,
      affiliateCode: affiliate?.code ?? null,
      affiliateCommission: affiliate?.commission ?? null,
      notifiedStatuses: [],
    };

    if (!saveOrder(order)) {
      setSubmitError("Could not save your order. Try again.");
      setSubmitting(false);
      return;
    }

    try {
      await sendNewOrderEmails(order);
    } catch {
      /* order saved — email is best-effort */
    }

    setPlaced({ orderId });
    clear();
    setSubmitting(false);
  }

  /* Order confirmation */
  if (placed) {
    return (
      <PageShell>
        <section className="mx-auto max-w-xl px-6 pt-32 pb-24 text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-emerald-600/30 bg-emerald-50 text-emerald-700">
            <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M20 6 9 17l-5-5" />
            </svg>
          </span>
          <h1 className="mt-6 font-display text-3xl">Order confirmed</h1>
          <p className="mt-3 text-muted-foreground">
            Thanks{fullName ? `, ${fullName.split(" ")[0]}` : ""}! Your order{" "}
            <span className="font-medium text-foreground">{placed.orderId}</span> has been placed.
            A confirmation email is on its way to {email || "your inbox"}.
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Shipping: {shippingOption.label} ({shippingOption.detail}).
          </p>
          <Link
            to="/catalog"
            search={catalogSearch}
            className="mt-8 inline-flex items-center justify-center rounded-full border border-foreground bg-foreground px-6 py-2.5 text-sm font-medium text-background transition-all hover:-translate-y-0.5 hover:shadow-md"
          >
            Continue shopping
          </Link>
        </section>
      </PageShell>
    );
  }

  /* Empty cart guard */
  if (items.length === 0) {
    return (
      <PageShell>
        <section className="mx-auto max-w-xl px-6 pt-32 pb-24 text-center">
          <h1 className="font-display text-3xl">Your cart is empty</h1>
          <p className="mt-3 text-muted-foreground">Add a few compounds before checking out.</p>
          <Link
            to="/catalog"
            search={catalogSearch}
            className="mt-8 inline-flex items-center justify-center rounded-full border border-foreground bg-foreground px-6 py-2.5 text-sm font-medium text-background transition-all hover:-translate-y-0.5 hover:shadow-md"
          >
            Browse the catalog
          </Link>
        </section>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <section className="mx-auto max-w-5xl px-6 pt-32 pb-24">
        <Link
          to="/cart"
          className="inline-flex text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          ← Back to cart
        </Link>
        <h1 className="mt-6 font-display text-4xl md:text-5xl">Checkout</h1>

        <form onSubmit={placeOrder} className="mt-10 grid gap-10 lg:grid-cols-3">
          {/* Left: details */}
          <div className="lg:col-span-2 space-y-10">
            {/* Contact */}
            <div>
              <h2 className="font-display text-xl">Contact</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Field label="Email" type="email" value={email} onChange={setEmail} placeholder="you@lab.com" />
                <Field label="Phone number" type="tel" value={phone} onChange={setPhone} placeholder="(555) 123-4567" />
              </div>
            </div>

            {/* Shipping address */}
            <div>
              <h2 className="font-display text-xl">Shipping address</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Field label="Full name" value={fullName} onChange={setFullName} className="sm:col-span-2" />
                <Field label="Address" value={address1} onChange={setAddress1} placeholder="Street address" className="sm:col-span-2" />
                <Field label="Apt / Suite (optional)" value={address2} onChange={setAddress2} required={false} className="sm:col-span-2" />
                <Field label="City" value={city} onChange={setCity} />
                <Field label="State / Region" value={stateRegion} onChange={setStateRegion} />
                <Field label="ZIP / Postal code" value={zip} onChange={setZip} />
                <Field label="Country" value={country} onChange={setCountry} />
              </div>
            </div>

            {/* Shipping method */}
            <div>
              <h2 className="font-display text-xl">Shipping method</h2>
              <div className="mt-4 space-y-3">
                {SHIPPING_OPTIONS.map((o) => {
                  const active = shipping === o.id;
                  return (
                    <label
                      key={o.id}
                      className={`flex cursor-pointer items-center justify-between gap-4 rounded-xl border p-4 transition-colors ${
                        active ? "border-foreground bg-muted/50" : "border-border hover:bg-muted/30"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                            active ? "border-foreground" : "border-muted-foreground"
                          }`}
                        >
                          {active && <span className="h-2 w-2 rounded-full bg-foreground" />}
                        </span>
                        <input
                          type="radio"
                          name="shipping"
                          value={o.id}
                          checked={active}
                          onChange={() => setShipping(o.id)}
                          className="sr-only"
                        />
                        <div>
                          <p className="text-sm font-medium">{o.label}</p>
                          <p className="text-xs text-muted-foreground">{o.detail}</p>
                        </div>
                      </div>
                      <span className="text-sm font-medium tabular-nums">${o.price}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: summary */}
          <aside className="lg:col-span-1">
            <div className="rounded-2xl border border-border p-6">
              <h2 className="font-display text-xl">Order summary</h2>
              <ul className="mt-4 space-y-2 text-sm">
                {items.map((i) => (
                  <li key={i.slug} className="flex justify-between gap-3">
                    <span className="text-muted-foreground">
                      {i.name} <span className="tabular-nums">× {i.qty}</span>
                    </span>
                    <span className="tabular-nums">${i.price * i.qty}</span>
                  </li>
                ))}
              </ul>

              <dl className="mt-4 space-y-2 border-t border-border pt-4 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Subtotal ({count})</dt>
                  <dd className="tabular-nums">${total}</dd>
                </div>
                {promo && (
                  <div className="flex justify-between text-emerald-700">
                    <dt>Discount ({promo.percent}%)</dt>
                    <dd className="tabular-nums">−${discount}</dd>
                  </div>
                )}
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">{shippingOption.label}</dt>
                  <dd className="tabular-nums">${shippingOption.price}</dd>
                </div>
                <div className="mt-3 flex justify-between border-t border-border pt-3 text-base font-medium">
                  <dt>Total</dt>
                  <dd className="tabular-nums">${grandTotal}</dd>
                </div>
              </dl>

              {submitError && (
                <p className="mt-3 text-xs text-destructive">{submitError}</p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="mt-6 w-full rounded-full border border-foreground bg-foreground py-3 text-sm font-medium text-background transition-all hover:-translate-y-0.5 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? "Placing order…" : `Place order · $${grandTotal}`}
              </button>

              <TrustBar className="mt-5" />

              <div className="mt-5">
                <p className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">Secure payment</p>
                <PaymentMethods className="mt-2" />
              </div>
            </div>
          </aside>
        </form>
      </section>
    </PageShell>
  );
}
