import { useCallback, useEffect, useState } from "react";
import {
  addPromo,
  deleteMessage,
  getMessages,
  getOrderById,
  getOrderStats,
  getOrders,
  getPromoDefinitions,
  getUnreadMessageCount,
  isActiveOrder,
  markMessageRead,
  markOrderStatusNotified,
  removePromo,
  setFeaturedPromo,
  shouldNotifyStatus,
  togglePromo,
  updateOrder,
  type ContactMessage,
  type Order,
  type OrderStatus,
  type PromoDefinition,
} from "@/admin";
import { getEmailLog, NOTIFY_EMAIL, sendOrderStatusEmail, STORE_EMAIL } from "@/email";
import {
  addApprovedEmail,
  getAllAffiliateProfiles,
  getApprovedEmails,
  getTotalPendingPayouts,
  getUnpaidCommission,
  markAllCommissionsPaid,
  markCommissionPaid,
  removeApprovedEmail,
  reverseAffiliateSale,
  type AffiliateProfile,
} from "@/affiliate";
import { STATUS_LABEL } from "@/components/orderLabels";

type Tab = "overview" | "orders" | "affiliates" | "promos" | "messages" | "emails";

const ORDER_STATUSES: OrderStatus[] = ["new", "processing", "shipped", "delivered", "cancelled"];

export function AdminDashboard() {
  const [tab, setTab] = useState<Tab>("overview");
  const [tick, setTick] = useState(0);
  const refresh = useCallback(() => setTick((n) => n + 1), []);

  useEffect(() => {
    for (const order of getOrders()) {
      if (order.status === "cancelled") reverseAffiliateSale(order.orderId);
    }
  }, [tick]);

  const stats = getOrderStats();
  const unread = getUnreadMessageCount();
  const pendingPayouts = getTotalPendingPayouts();
  const affiliateCount = getApprovedEmails().length;

  const tabs: { id: Tab; label: string; badge?: number }[] = [
    { id: "overview", label: "Overview" },
    { id: "orders", label: "Orders", badge: stats.pendingCount || undefined },
    { id: "affiliates", label: "Affiliates" },
    { id: "promos", label: "Promo codes" },
    { id: "messages", label: "Messages", badge: unread || undefined },
    { id: "emails", label: "Email log" },
  ];

  return (
    <div className="rounded-2xl border border-border bg-muted/20 p-4 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="font-display text-xl">Site admin</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Orders, affiliates, promos, and customer messages.
          </p>
        </div>
      </div>

      <nav className="mt-6 flex gap-1 overflow-x-auto border-b border-border pb-px">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`relative shrink-0 px-3 py-2 text-sm transition-colors ${
              tab === t.id
                ? "font-medium text-foreground after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {t.label}
            {t.badge != null && t.badge > 0 && (
              <span className="ml-1.5 rounded-full bg-foreground px-1.5 py-0.5 text-[10px] font-medium text-background">
                {t.badge}
              </span>
            )}
          </button>
        ))}
      </nav>

      <div className="mt-6">
        {tab === "overview" && (
          <OverviewPanel
            key={tick}
            stats={stats}
            unread={unread}
            affiliateCount={affiliateCount}
            pendingPayouts={pendingPayouts}
            onGoOrders={() => setTab("orders")}
            onGoMessages={() => setTab("messages")}
          />
        )}
        {tab === "orders" && <OrdersPanel revision={tick} onChange={refresh} />}
        {tab === "affiliates" && <AffiliatesPanel revision={tick} onChange={refresh} />}
        {tab === "promos" && <PromosPanel />}
        {tab === "messages" && <MessagesPanel onChange={refresh} />}
        {tab === "emails" && <EmailsPanel revision={tick} />}
      </div>
    </div>
  );
}

function OverviewPanel({
  stats,
  unread,
  affiliateCount,
  pendingPayouts,
  onGoOrders,
  onGoMessages,
}: {
  stats: ReturnType<typeof getOrderStats>;
  unread: number;
  affiliateCount: number;
  pendingPayouts: number;
  onGoOrders: () => void;
  onGoMessages: () => void;
}) {
  const cards = [
    ["Today's revenue", `$${stats.todayRevenue.toFixed(2)}`],
    ["This week", `$${stats.weekRevenue.toFixed(2)}`],
    ["All-time revenue", `$${stats.totalRevenue.toFixed(2)}`],
    ["Active orders", stats.orderCount],
    ...(stats.cancelledCount > 0 ? [["Cancelled", stats.cancelledCount] as const] : []),
    ["Pending fulfillment", stats.pendingCount],
    ["Unread messages", unread],
    ["Active affiliates", affiliateCount],
    ["Unpaid commissions", `$${pendingPayouts.toFixed(2)}`],
  ];

  return (
    <div>
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {cards.map(([label, value]) => (
          <div key={label as string} className="rounded-xl border border-border bg-background p-4">
            <dt className="text-xs uppercase tracking-wide text-muted-foreground">{label}</dt>
            <dd className="mt-1 font-display text-2xl tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-6 flex flex-wrap gap-3">
        {stats.pendingCount > 0 && (
          <button
            type="button"
            onClick={onGoOrders}
            className="rounded-full border border-foreground px-4 py-2 text-sm font-medium hover:bg-foreground hover:text-background"
          >
            View {stats.pendingCount} pending order{stats.pendingCount === 1 ? "" : "s"}
          </button>
        )}
        {unread > 0 && (
          <button
            type="button"
            onClick={onGoMessages}
            className="rounded-full border border-border px-4 py-2 text-sm font-medium hover:bg-muted"
          >
            Read {unread} message{unread === 1 ? "" : "s"}
          </button>
        )}
      </div>
    </div>
  );
}

function OrdersPanel({ revision, onChange }: { revision: number; onChange: () => void }) {
  const [orders, setOrders] = useState<Order[]>(() => getOrders());
  const [expanded, setExpanded] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, { status: OrderStatus; tracking: string }>>(
    {},
  );
  const [saving, setSaving] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Record<string, string>>({});

  useEffect(() => {
    setOrders(getOrders());
  }, [revision]);

  function getDraft(order: Order) {
    return drafts[order.orderId] ?? {
      status: order.status,
      tracking: order.trackingNumber ?? "",
    };
  }

  function setDraft(orderId: string, patch: Partial<{ status: OrderStatus; tracking: string }>) {
    const order = orders.find((o) => o.orderId === orderId);
    if (!order) return;
    const current = getDraft(order);
    setDrafts((d) => ({ ...d, [orderId]: { ...current, ...patch } }));
  }

  async function saveOrderUpdate(orderId: string) {
    const order = orders.find((o) => o.orderId === orderId);
    if (!order) return;

    const draft = getDraft(order);
    setSaving(orderId);
    setFeedback((f) => ({ ...f, [orderId]: "" }));

    const patch: Partial<Order> = {
      status: draft.status,
      trackingNumber: draft.tracking.trim() || null,
    };

    if (!updateOrder(orderId, patch)) {
      setFeedback((f) => ({ ...f, [orderId]: "Could not save — try again." }));
      setSaving(null);
      return;
    }

    let updated = getOrderById(orderId);
    if (!updated) {
      setSaving(null);
      return;
    }

    let msg = "Order updated.";
    if (shouldNotifyStatus(updated, draft.status)) {
      const emailResult = await sendOrderStatusEmail(updated, draft.status);
      if (emailResult.ok) {
        markOrderStatusNotified(orderId, draft.status);
        msg = `Saved · Email sent to ${updated.email}`;
      } else {
        msg = `Saved · Email failed (${emailResult.error ?? "check Email log tab"})`;
      }
    }

    setOrders(getOrders());
    setDrafts((d) => {
      const next = { ...d };
      delete next[orderId];
      return next;
    });
    setFeedback((f) => ({ ...f, [orderId]: msg }));
    onChange();
    setSaving(null);
    window.setTimeout(() => {
      setFeedback((f) => {
        const next = { ...f };
        delete next[orderId];
        return next;
      });
    }, 5000);
  }

  if (orders.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No orders yet. Place a test order at checkout — it will show here and email {NOTIFY_EMAIL}.
      </p>
    );
  }

  return (
    <ul className="divide-y divide-border border-y border-border">
      {orders.map((o) => {
        const open = expanded === o.orderId;
        const draft = getDraft(o);
        const dirty =
          draft.status !== o.status ||
          (draft.tracking.trim() || "") !== (o.trackingNumber ?? "");

        return (
          <li key={o.orderId} className={`py-4 ${!isActiveOrder(o.status) ? "opacity-70" : ""}`}>
            <button
              type="button"
              onClick={() => setExpanded(open ? null : o.orderId)}
              className="flex w-full items-start justify-between gap-4 text-left"
            >
              <div>
                <p className="text-sm font-medium">{o.orderId}</p>
                <p className="text-xs text-muted-foreground">
                  {new Date(o.date).toLocaleString()} · {o.fullName || o.email}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {o.items.map((i) => `${i.name} ×${i.qty}`).join(", ")}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p
                  className={`text-sm font-medium tabular-nums ${
                    !isActiveOrder(o.status) ? "text-muted-foreground line-through" : ""
                  }`}
                >
                  ${o.grandTotal.toFixed(2)}
                </p>
                <p className="text-xs text-muted-foreground">{STATUS_LABEL[o.status]}</p>
              </div>
            </button>

            {open && (
              <div className="mt-4 space-y-4 rounded-xl border border-border bg-background p-4 text-sm">
                {!isActiveOrder(o.status) && (
                  <p className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive">
                    Cancelled — this order no longer counts toward revenue or affiliate payouts.
                  </p>
                )}
                <div className="grid gap-2 sm:grid-cols-2">
                  <p>
                    <span className="text-muted-foreground">Email:</span> {o.email}
                  </p>
                  <p>
                    <span className="text-muted-foreground">Phone:</span> {o.phone || "—"}
                  </p>
                  <p className="sm:col-span-2">
                    <span className="text-muted-foreground">Ship to:</span>{" "}
                    {[o.address1, o.address2, o.city, o.stateRegion, o.zip, o.country]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                  <p>
                    <span className="text-muted-foreground">Shipping:</span> {o.shippingLabel} ($
                    {o.shippingPrice})
                  </p>
                  {o.promoCode && (
                    <p>
                      <span className="text-muted-foreground">Promo:</span> {o.promoCode} (−$
                      {o.discount})
                    </p>
                  )}
                  {o.affiliateCode && (
                    <p>
                      <span className="text-muted-foreground">Affiliate:</span> {o.affiliateCode} (+$
                      {o.affiliateCommission?.toFixed(2)})
                    </p>
                  )}
                </div>

                <label className="flex flex-col gap-1.5">
                  <span className="text-xs uppercase tracking-wide text-muted-foreground">Status</span>
                  <select
                    value={draft.status}
                    onChange={(e) =>
                      setDraft(o.orderId, { status: e.target.value as OrderStatus })
                    }
                    className="rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none"
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {STATUS_LABEL[s]}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-xs uppercase tracking-wide text-muted-foreground">
                    Tracking number
                  </span>
                  <input
                    type="text"
                    placeholder="1Z999AA10123456784"
                    value={draft.tracking}
                    onChange={(e) => setDraft(o.orderId, { tracking: e.target.value })}
                    className="min-h-10 rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none"
                  />
                </label>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={!dirty || saving === o.orderId}
                    onClick={() => saveOrderUpdate(o.orderId)}
                    className="rounded-full border border-foreground bg-foreground px-5 py-2 text-sm font-medium text-background disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {saving === o.orderId ? "Saving…" : "Save & notify customer"}
                  </button>
                  {dirty && (
                    <button
                      type="button"
                      disabled={saving === o.orderId}
                      onClick={() => {
                        setDrafts((d) => {
                          const next = { ...d };
                          delete next[o.orderId];
                          return next;
                        });
                      }}
                      className="rounded-full border border-border px-4 py-2 text-sm hover:bg-muted disabled:opacity-50"
                    >
                      Reset changes
                    </button>
                  )}
                  {dirty && (
                    <span className="text-xs text-muted-foreground">Unsaved changes</span>
                  )}
                </div>

                {feedback[o.orderId] && (
                  <p className="text-xs text-emerald-700">{feedback[o.orderId]}</p>
                )}
                <p className="text-xs text-muted-foreground">
                  Status changes email the customer at {o.email}. You get a copy at {NOTIFY_EMAIL}.
                </p>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function AffiliatesPanel({ revision, onChange }: { revision: number; onChange: () => void }) {
  const [emails, setEmails] = useState<string[]>([]);
  const [profiles, setProfiles] = useState<AffiliateProfile[]>([]);
  const [newEmail, setNewEmail] = useState("");
  const [addError, setAddError] = useState("");

  function refresh() {
    setEmails(getApprovedEmails());
    setProfiles(getAllAffiliateProfiles());
  }

  useEffect(() => {
    refresh();
  }, [revision]);

  function onAddEmail(e: React.FormEvent) {
    e.preventDefault();
    setAddError("");
    if (!addApprovedEmail(newEmail)) {
      setAddError("Enter a valid email address.");
      return;
    }
    setNewEmail("");
    refresh();
    onChange();
  }

  return (
    <div>
      <form onSubmit={onAddEmail} className="flex flex-col gap-3 sm:flex-row">
        <input
          type="email"
          required
          value={newEmail}
          onChange={(e) => setNewEmail(e.target.value)}
          placeholder="partner@lab.com"
          className="min-h-11 flex-1 rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-foreground/40"
        />
        <button
          type="submit"
          className="shrink-0 rounded-full border border-foreground bg-foreground px-6 py-2.5 text-sm font-medium text-background"
        >
          Approve affiliate
        </button>
      </form>
      {addError && <p className="mt-2 text-xs text-destructive">{addError}</p>}

      {emails.length === 0 ? (
        <p className="mt-6 text-sm text-muted-foreground">No affiliates approved yet.</p>
      ) : (
        <ul className="mt-6 divide-y divide-border border-y border-border">
          {emails.map((email) => {
            const profile = profiles.find((p) => p.email.toLowerCase() === email.toLowerCase());
            const unpaid = profile ? getUnpaidCommission(profile) : 0;
            return (
              <li key={email} className="py-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium">{email}</p>
                    {profile ? (
                      <p className="text-xs text-muted-foreground">
                        Code {profile.code} · ${profile.totalEarned.toFixed(2)} earned ·{" "}
                        {profile.clicks} clicks
                        {unpaid > 0 && (
                          <span className="text-amber-700"> · ${unpaid.toFixed(2)} unpaid</span>
                        )}
                      </p>
                    ) : (
                      <p className="text-xs text-muted-foreground">
                        Not logged in yet — activates on next login
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      removeApprovedEmail(email);
                      refresh();
                      onChange();
                    }}
                    className="shrink-0 text-xs text-destructive hover:underline"
                  >
                    Remove
                  </button>
                </div>

                {profile && profile.orders.length > 0 && (
                  <ul className="mt-3 space-y-2 rounded-lg border border-border bg-background p-3">
                    {profile.orders.map((o) => (
                      <li
                        key={o.orderId}
                        className="flex items-center justify-between gap-3 text-xs"
                      >
                        <span className="text-muted-foreground">
                          {o.orderId} · ${o.commission.toFixed(2)}
                          {o.paid ? (
                            <span className="ml-2 text-emerald-700">Paid</span>
                          ) : (
                            <span className="ml-2 text-amber-700">Unpaid</span>
                          )}
                        </span>
                        {!o.paid && (
                          <button
                            type="button"
                            onClick={() => {
                              markCommissionPaid(profile.code, o.orderId);
                              refresh();
                            }}
                            className="text-foreground hover:underline"
                          >
                            Mark paid
                          </button>
                        )}
                      </li>
                    ))}
                    {unpaid > 0 && (
                      <li className="pt-2 border-t border-border">
                        <button
                          type="button"
                          onClick={() => {
                            markAllCommissionsPaid(profile.code);
                            refresh();
                          }}
                          className="text-xs font-medium hover:underline"
                        >
                          Mark all paid (${unpaid.toFixed(2)})
                        </button>
                      </li>
                    )}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

const PROMO_ERROR: Record<string, string> = {
  empty: "Enter a promo code.",
  "invalid-percent": "Discount must be between 1 and 100.",
  duplicate: "That code already exists.",
  "save-failed": "Could not save — check browser storage settings.",
};

function PromosPanel() {
  const [promos, setPromos] = useState<PromoDefinition[]>(() => getPromoDefinitions());
  const [newCode, setNewCode] = useState("");
  const [newPercent, setNewPercent] = useState("10");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function reload() {
    setPromos(getPromoDefinitions());
  }

  function onAdd(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    const pct = Number(newPercent);
    const added = newCode.trim().toUpperCase();
    const result = addPromo(newCode, pct);
    if (!result.ok) {
      setError(PROMO_ERROR[result.reason] ?? "Could not add code.");
      return;
    }
    setNewCode("");
    setNewPercent("10");
    reload();
    setSuccess(`Added ${added} — use it at checkout now.`);
    window.setTimeout(() => setSuccess(""), 4000);
  }

  return (
    <div>
      <form onSubmit={onAdd} className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <label className="flex flex-1 flex-col gap-1.5">
          <span className="text-xs uppercase tracking-wide text-muted-foreground">Code</span>
          <input
            required
            value={newCode}
            onChange={(e) => setNewCode(e.target.value.toUpperCase())}
            placeholder="NEWCODE"
            className="min-h-11 rounded-lg border border-border bg-background px-3 py-2.5 font-mono text-sm outline-none"
          />
        </label>
        <label className="flex w-full flex-col gap-1.5 sm:w-28">
          <span className="text-xs uppercase tracking-wide text-muted-foreground">Discount %</span>
          <input
            required
            type="number"
            min={1}
            max={100}
            value={newPercent}
            onChange={(e) => setNewPercent(e.target.value)}
            className="min-h-11 rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none"
          />
        </label>
        <button
          type="submit"
          className="shrink-0 rounded-full border border-foreground bg-foreground px-6 py-2.5 text-sm font-medium text-background"
        >
          Add code
        </button>
      </form>
      {error && <p className="mt-2 text-xs text-destructive">{error}</p>}
      {success && <p className="mt-2 text-xs text-emerald-700">{success}</p>}

      <ul className="mt-6 divide-y divide-border border-y border-border">
        {promos.map((p) => (
          <li key={p.code} className="flex flex-wrap items-center justify-between gap-3 py-4">
            <div>
              <p className="font-mono text-sm font-medium">{p.code}</p>
              <p className="text-xs text-muted-foreground">
                {p.percent}% off · {p.enabled ? "Active" : "Disabled"}
                {p.featured && " · Featured on homepage"}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  togglePromo(p.code);
                  reload();
                }}
                className="rounded-full border border-border px-3 py-1 text-xs hover:bg-muted"
              >
                {p.enabled ? "Disable" : "Enable"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setFeaturedPromo(p.code);
                  reload();
                }}
                className="rounded-full border border-border px-3 py-1 text-xs hover:bg-muted"
              >
                Set featured
              </button>
              <button
                type="button"
                onClick={() => {
                  if (promos.length <= 1) return;
                  removePromo(p.code);
                  reload();
                }}
                className="rounded-full border border-border px-3 py-1 text-xs text-destructive hover:bg-muted"
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function MessagesPanel({ onChange }: { onChange: () => void }) {
  const [messages, setMessages] = useState<ContactMessage[]>(() => getMessages());
  const [expanded, setExpanded] = useState<string | null>(null);

  function reload() {
    setMessages(getMessages());
  }

  function reloadAndNotify() {
    reload();
    onChange();
  }

  if (messages.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No messages yet. Contact form submissions appear here.
      </p>
    );
  }

  return (
    <ul className="divide-y divide-border border-y border-border">
      {messages.map((m) => {
        const open = expanded === m.id;
        return (
          <li key={m.id} className="py-4">
            <button
              type="button"
              onClick={() => {
                const wasUnread = !m.read;
                if (wasUnread) markMessageRead(m.id);
                setExpanded(open ? null : m.id);
                reload();
                if (wasUnread) onChange();
              }}
              className="flex w-full items-start justify-between gap-4 text-left"
            >
              <div>
                <p className={`text-sm ${m.read ? "font-normal" : "font-medium"}`}>
                  {m.name}
                  {!m.read && (
                    <span className="ml-2 rounded-full bg-foreground px-1.5 py-0.5 text-[10px] text-background">
                      New
                    </span>
                  )}
                </p>
                <p className="text-xs text-muted-foreground">
                  {m.email}
                  {m.org ? ` · ${m.org}` : ""}
                </p>
                {!open && (
                  <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">{m.message}</p>
                )}
              </div>
              <span className="shrink-0 text-xs text-muted-foreground">
                {new Date(m.date).toLocaleDateString()}
              </span>
            </button>
            {open && (
              <div className="mt-3 rounded-xl border border-border bg-background p-4 text-sm">
                <p className="whitespace-pre-wrap leading-relaxed">{m.message}</p>
                <div className="mt-4 flex gap-3">
                  <a
                    href={`mailto:${m.email}`}
                    className="text-xs font-medium underline underline-offset-4"
                  >
                    Reply via email
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      deleteMessage(m.id);
                      setExpanded(null);
                      reloadAndNotify();
                    }}
                    className="text-xs text-destructive hover:underline"
                  >
                    Delete
                  </button>
                </div>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function EmailsPanel({ revision }: { revision: number }) {
  const [log, setLog] = useState(() => getEmailLog());

  useEffect(() => {
    setLog(getEmailLog());
  }, [revision]);

  return (
    <div>
      <p className="text-sm text-muted-foreground">
        Order and contact alerts go to{" "}
        <span className="font-medium text-foreground">{NOTIFY_EMAIL}</span> (CC: {STORE_EMAIL}).
        First-time setup: check that inbox for a FormSubmit activation link.
      </p>

      {log.length === 0 ? (
        <p className="mt-6 text-sm text-muted-foreground">
          No emails logged yet. Place an order or send a contact message to test.
        </p>
      ) : (
        <ul className="mt-6 divide-y divide-border border-y border-border">
          {log.map((entry) => (
            <li key={entry.id} className="py-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-medium">{entry.subject}</p>
                  <p className="text-xs text-muted-foreground">
                    To {entry.to} · {new Date(entry.date).toLocaleString()}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">{entry.preview}…</p>
                  {entry.error && <p className="mt-1 text-xs text-destructive">{entry.error}</p>}
                </div>
                <span
                  className={`shrink-0 text-xs font-medium ${
                    entry.status === "sent" ? "text-emerald-700" : "text-destructive"
                  }`}
                >
                  {entry.status === "sent" ? "Sent" : "Failed"}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
