import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/SiteLayout";
import { findOrder, type Order } from "@/admin";
import { STATUS_LABEL } from "@/components/orderLabels";
import { pageHead } from "@/seo";

type TrackSearch = { order?: string; email?: string };

export const Route = createFileRoute("/track")({
  validateSearch: (search: Record<string, unknown>): TrackSearch => ({
    order: typeof search.order === "string" ? search.order : "",
    email: typeof search.email === "string" ? search.email : "",
  }),
  head: () => pageHead("Track order", "Track your Pulse Labs order status."),
  component: Track,
});

function Track() {
  const initial = Route.useSearch();
  const [orderId, setOrderId] = useState(initial.order ?? "");
  const [email, setEmail] = useState(initial.email ?? "");
  const [result, setResult] = useState<Order | null | undefined>(undefined);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setResult(findOrder(orderId, email) ?? null);
  }

  return (
    <PageShell>
      <section className="mx-auto max-w-md px-6 pt-32 pb-24">
        <h1 className="font-display text-4xl">Track order</h1>
        <p className="mt-3 text-sm text-muted-foreground">Enter your order ID and checkout email.</p>

        <form onSubmit={onSubmit} className="mt-8 space-y-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs uppercase tracking-wide text-muted-foreground">Order ID</span>
            <input
              required
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              placeholder="PL-12345678"
              className="rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs uppercase tracking-wide text-muted-foreground">Email</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none"
            />
          </label>
          <button type="submit" className="w-full rounded-full border border-foreground bg-foreground py-2.5 text-sm font-medium text-background">
            Track
          </button>
        </form>

        {result === null && (
          <p className="mt-6 text-sm text-destructive">No order found. Check your order ID and email.</p>
        )}

        {result && (
          <div className="mt-8 rounded-2xl border border-border p-6 text-sm">
            <p className="font-medium">{result.orderId}</p>
            <p className="mt-2 text-muted-foreground">Status: {STATUS_LABEL[result.status]}</p>
            <p className="text-muted-foreground">Total: ${result.grandTotal}</p>
            <p className="text-muted-foreground">Shipping: {result.shippingLabel}</p>
            {result.trackingNumber && (
              <p className="mt-2">
                Tracking: <span className="font-mono">{result.trackingNumber}</span>
              </p>
            )}
            <ul className="mt-4 space-y-1 text-xs text-muted-foreground">
              {result.items.map((i) => (
                <li key={i.slug}>
                  {i.name} × {i.qty}
                </li>
              ))}
            </ul>
          </div>
        )}

        <Link to="/account" className="mt-8 inline-block text-sm text-muted-foreground hover:text-foreground">
          View order history in account →
        </Link>
      </section>
    </PageShell>
  );
}
