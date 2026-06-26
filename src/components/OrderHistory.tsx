import { Link } from "@tanstack/react-router";
import { getOrdersByEmail, type Order } from "@/admin";
import { STATUS_LABEL } from "@/components/orderLabels";
import { catalogSearch } from "@/routerLinks";

export function OrderHistory({ email }: { email: string }) {
  const orders = getOrdersByEmail(email);

  if (orders.length === 0) {
    return (
      <div className="rounded-2xl border border-border bg-muted/30 p-6">
        <h2 className="font-display text-lg">Order history</h2>
        <p className="mt-2 text-sm text-muted-foreground">No orders yet for this account.</p>
        <Link to="/catalog" search={catalogSearch} className="mt-4 inline-block text-sm underline underline-offset-4">
          Browse catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-border p-6">
      <h2 className="font-display text-lg">Order history</h2>
      <ul className="mt-4 divide-y divide-border border-y border-border">
        {orders.map((o) => (
          <OrderRow key={o.orderId} order={o} />
        ))}
      </ul>
    </div>
  );
}

function OrderRow({ order: o }: { order: Order }) {
  return (
    <li className="py-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium">{o.orderId}</p>
          <p className="text-xs text-muted-foreground">{new Date(o.date).toLocaleDateString()}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {o.items.map((i) => `${i.name} ×${i.qty}`).join(", ")}
          </p>
        </div>
        <div className="text-right">
          <p className="text-sm font-medium tabular-nums">${o.grandTotal}</p>
          <p className="text-xs text-muted-foreground">{STATUS_LABEL[o.status]}</p>
        </div>
      </div>
      {o.trackingNumber && (
        <p className="mt-2 text-xs">
          Tracking:{" "}
          <Link to="/track" search={{ order: o.orderId, email: o.email }} className="underline underline-offset-4">
            {o.trackingNumber}
          </Link>
        </p>
      )}
    </li>
  );
}
