/* Orders, promos, and contact messages — demo storage in localStorage. */

import { reverseAffiliateSale } from "@/affiliate";

export type OrderStatus = "new" | "processing" | "shipped" | "delivered" | "cancelled";

/** Orders that count toward revenue and fulfillment metrics. */
export function isActiveOrder(status: OrderStatus): boolean {
  return status !== "cancelled";
}

export type OrderLine = {
  slug: string;
  name: string;
  price: number;
  qty: number;
};

export type Order = {
  orderId: string;
  date: string;
  email: string;
  fullName: string;
  phone: string;
  address1: string;
  address2: string;
  city: string;
  stateRegion: string;
  zip: string;
  country: string;
  shippingId: string;
  shippingLabel: string;
  shippingPrice: number;
  items: OrderLine[];
  subtotal: number;
  discount: number;
  promoCode: string | null;
  grandTotal: number;
  status: OrderStatus;
  trackingNumber: string | null;
  affiliateCode: string | null;
  affiliateCommission: number | null;
  /** Prevents duplicate status emails for the same transition. */
  notifiedStatuses?: OrderStatus[];
};

function normalizeOrder(raw: unknown): Order | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Partial<Order>;
  if (typeof o.orderId !== "string" || !o.orderId) return null;
  return {
    orderId: o.orderId,
    date: o.date ?? new Date().toISOString(),
    email: o.email ?? "",
    fullName: o.fullName ?? "",
    phone: o.phone ?? "",
    address1: o.address1 ?? "",
    address2: o.address2 ?? "",
    city: o.city ?? "",
    stateRegion: o.stateRegion ?? "",
    zip: o.zip ?? "",
    country: o.country ?? "",
    shippingId: o.shippingId ?? "standard",
    shippingLabel: o.shippingLabel ?? "Standard shipping",
    shippingPrice: o.shippingPrice ?? 0,
    items: Array.isArray(o.items) ? o.items : [],
    subtotal: o.subtotal ?? 0,
    discount: o.discount ?? 0,
    promoCode: o.promoCode ?? null,
    grandTotal: o.grandTotal ?? 0,
    status: o.status ?? "new",
    trackingNumber: o.trackingNumber ?? null,
    affiliateCode: o.affiliateCode ?? null,
    affiliateCommission: o.affiliateCommission ?? null,
    notifiedStatuses: Array.isArray(o.notifiedStatuses) ? o.notifiedStatuses : [],
  };
}

export type PromoDefinition = {
  code: string;
  percent: number;
  enabled: boolean;
  featured: boolean;
};

export type ContactMessage = {
  id: string;
  date: string;
  name: string;
  email: string;
  org: string;
  message: string;
  read: boolean;
};

const ORDERS_KEY = "pulse-labs-orders";
const PROMOS_KEY = "pulse-labs-promo-definitions";
const MESSAGES_KEY = "pulse-labs-messages";

const DEFAULT_PROMOS: PromoDefinition[] = [
  { code: "WELCOME10", percent: 10, enabled: true, featured: true },
  { code: "PULSE15", percent: 15, enabled: true, featured: false },
  { code: "RESEARCH20", percent: 20, enabled: true, featured: false },
];

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function normalizePromo(raw: unknown): PromoDefinition | null {
  if (!raw || typeof raw !== "object") return null;
  const p = raw as Partial<PromoDefinition>;
  if (typeof p.code !== "string" || !p.code.trim()) return null;
  const percent = Number(p.percent);
  if (!Number.isFinite(percent) || percent <= 0 || percent > 100) return null;
  return {
    code: p.code.trim().toUpperCase(),
    percent,
    enabled: p.enabled !== false,
    featured: p.featured === true,
  };
}

function migrateLegacyPromos(stored: unknown): PromoDefinition[] | null {
  if (!stored || typeof stored !== "object" || Array.isArray(stored)) return null;
  const entries = Object.entries(stored as Record<string, unknown>);
  if (entries.length === 0) return null;
  const migrated = entries
    .map(([code, percent]) => normalizePromo({ code, percent, enabled: true, featured: false }))
    .filter((p): p is PromoDefinition => p !== null);
  return migrated.length > 0 ? migrated : null;
}

function seedDefaultPromos(): PromoDefinition[] {
  return DEFAULT_PROMOS.map((p) => ({ ...p }));
}

/* ------------------------------- Promos ------------------------------- */

export function getPromoDefinitions(): PromoDefinition[] {
  const stored = readJson<unknown>(PROMOS_KEY, null);

  if (Array.isArray(stored)) {
    const normalized = stored
      .map(normalizePromo)
      .filter((p): p is PromoDefinition => p !== null);
    if (normalized.length > 0) return normalized;
  }

  const migrated = migrateLegacyPromos(stored);
  if (migrated) {
    writeJson(PROMOS_KEY, migrated);
    return migrated;
  }

  const defaults = seedDefaultPromos();
  writeJson(PROMOS_KEY, defaults);
  return defaults;
}

export function savePromoDefinitions(promos: PromoDefinition[]): boolean {
  return writeJson(PROMOS_KEY, promos);
}

export function getPromoCodes(): Record<string, number> {
  const map: Record<string, number> = {};
  for (const p of getPromoDefinitions()) {
    if (p.enabled) map[p.code.toUpperCase()] = p.percent;
  }
  return map;
}

export function getPromoPercent(code: string): number | null {
  const normalized = code.trim().toUpperCase();
  const promo = getPromoDefinitions().find((p) => p.code.toUpperCase() === normalized);
  return promo?.enabled ? promo.percent : null;
}

export function getFeaturedPromo(): { code: string; percent: number } {
  const promos = getPromoDefinitions();
  const featured = promos.find((p) => p.featured && p.enabled) ?? promos.find((p) => p.enabled);
  return featured
    ? { code: featured.code, percent: featured.percent }
    : { code: "WELCOME10", percent: 10 };
}

export type AddPromoResult =
  | { ok: true }
  | { ok: false; reason: "empty" | "invalid-percent" | "duplicate" | "save-failed" };

export function addPromo(code: string, percent: number): AddPromoResult {
  const normalized = code.trim().toUpperCase();
  if (!normalized) return { ok: false, reason: "empty" };
  if (!Number.isFinite(percent) || percent <= 0 || percent > 100) {
    return { ok: false, reason: "invalid-percent" };
  }

  const promos = getPromoDefinitions();
  if (promos.some((p) => p.code.toUpperCase() === normalized)) {
    return { ok: false, reason: "duplicate" };
  }

  const next = [
    ...promos,
    { code: normalized, percent: Math.round(percent), enabled: true, featured: false },
  ];
  if (!savePromoDefinitions(next)) return { ok: false, reason: "save-failed" };
  return { ok: true };
}

export function togglePromo(code: string): boolean {
  const promos = getPromoDefinitions().map((p) =>
    p.code.toUpperCase() === code.toUpperCase() ? { ...p, enabled: !p.enabled } : p,
  );
  return savePromoDefinitions(promos);
}

export function setFeaturedPromo(code: string): boolean {
  const normalized = code.toUpperCase();
  const promos = getPromoDefinitions().map((p) => ({
    ...p,
    featured: p.code.toUpperCase() === normalized,
  }));
  return savePromoDefinitions(promos);
}

export function removePromo(code: string): boolean {
  const promos = getPromoDefinitions().filter((p) => p.code.toUpperCase() !== code.toUpperCase());
  if (promos.length === 0) return false;
  return savePromoDefinitions(promos);
}

/* ------------------------------- Orders ------------------------------- */

export function getOrders(): Order[] {
  const raw = readJson<unknown[]>(ORDERS_KEY, []);
  if (!Array.isArray(raw)) return [];
  return raw.map(normalizeOrder).filter((o): o is Order => o !== null);
}

export function getOrderById(orderId: string): Order | null {
  return getOrders().find((o) => o.orderId === orderId) ?? null;
}

export function getOrdersByEmail(email: string): Order[] {
  const normalized = email.trim().toLowerCase();
  return getOrders().filter((o) => o.email.trim().toLowerCase() === normalized);
}

export function findOrder(orderId: string, email: string): Order | null {
  const normalized = email.trim().toLowerCase();
  return (
    getOrders().find(
      (o) => o.orderId.toUpperCase() === orderId.trim().toUpperCase() && o.email.trim().toLowerCase() === normalized,
    ) ?? null
  );
}

export function saveOrder(order: Order): boolean {
  const orders = getOrders();
  orders.unshift({ ...order, notifiedStatuses: order.notifiedStatuses ?? [] });
  return writeJson(ORDERS_KEY, orders);
}

export function updateOrder(orderId: string, patch: Partial<Order>): boolean {
  const orders = getOrders();
  const existing = orders.find((o) => o.orderId === orderId);
  if (!existing) return false;

  const nextStatus = patch.status ?? existing.status;
  const wasCancelled = existing.status === "cancelled";
  const isCancelled = nextStatus === "cancelled";

  const ordersNext = orders.map((o) => (o.orderId === orderId ? { ...o, ...patch } : o));
  const saved = writeJson(ORDERS_KEY, ordersNext);

  if (saved && isCancelled && !wasCancelled) {
    reverseAffiliateSale(orderId);
  }

  return saved;
}

export function shouldNotifyStatus(order: Order, status: OrderStatus): boolean {
  if (status === "new") return false;
  return !(order.notifiedStatuses ?? []).includes(status);
}

export function markOrderStatusNotified(orderId: string, status: OrderStatus): boolean {
  const order = getOrderById(orderId);
  if (!order) return false;
  const notified = [...(order.notifiedStatuses ?? [])];
  if (!notified.includes(status)) notified.push(status);
  return updateOrder(orderId, { notifiedStatuses: notified });
}

export function getOrderStats() {
  const orders = getOrders();
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfWeek = startOfDay - now.getDay() * 86_400_000;

  let todayRevenue = 0;
  let weekRevenue = 0;
  let totalRevenue = 0;
  let pendingCount = 0;
  let activeCount = 0;
  let cancelledCount = 0;

  for (const o of orders) {
    if (!isActiveOrder(o.status)) {
      cancelledCount += 1;
      continue;
    }

    activeCount += 1;
    const t = new Date(o.date).getTime();
    totalRevenue += o.grandTotal;
    if (t >= startOfDay) todayRevenue += o.grandTotal;
    if (t >= startOfWeek) weekRevenue += o.grandTotal;
    if (o.status === "new" || o.status === "processing") pendingCount += 1;
  }

  return {
    orderCount: activeCount,
    cancelledCount,
    todayRevenue,
    weekRevenue,
    totalRevenue,
    pendingCount,
  };
}

/* ------------------------------ Messages ------------------------------ */

export function getMessages(): ContactMessage[] {
  return readJson<ContactMessage[]>(MESSAGES_KEY, []);
}

export function addMessage(msg: Omit<ContactMessage, "id" | "date" | "read">): void {
  const messages = getMessages();
  messages.unshift({
    ...msg,
    id: `msg-${Date.now()}`,
    date: new Date().toISOString(),
    read: false,
  });
  writeJson(MESSAGES_KEY, messages);
}

export function markMessageRead(id: string): void {
  const messages = getMessages().map((m) => (m.id === id ? { ...m, read: true } : m));
  writeJson(MESSAGES_KEY, messages);
}

export function deleteMessage(id: string): void {
  writeJson(
    MESSAGES_KEY,
    getMessages().filter((m) => m.id !== id),
  );
}

export function getUnreadMessageCount(): number {
  return getMessages().filter((m) => !m.read).length;
}
