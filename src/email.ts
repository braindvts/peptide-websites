import { ADMIN_EMAIL } from "@/affiliate";
import type { ContactMessage, Order, OrderStatus } from "@/admin";

/** Public store inbox shown on the contact page. */
export const STORE_EMAIL = "pulselabs@gmail.com";

/** Where FormSubmit delivers admin alerts (your login email). */
export const NOTIFY_EMAIL = ADMIN_EMAIL;

const FORM_SUBMIT_URL = `https://formsubmit.co/ajax/${encodeURIComponent(NOTIFY_EMAIL)}`;
const EMAIL_LOG_KEY = "pulse-labs-email-log";
const WEB3FORMS_KEY = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY as string | undefined;

export type EmailLogEntry = {
  id: string;
  date: string;
  to: string;
  subject: string;
  preview: string;
  status: "sent" | "failed";
  error?: string;
};

function logEmail(entry: Omit<EmailLogEntry, "id" | "date">) {
  if (typeof window === "undefined") return;
  try {
    const log = getEmailLog();
    log.unshift({
      ...entry,
      id: `email-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      date: new Date().toISOString(),
    });
    window.localStorage.setItem(EMAIL_LOG_KEY, JSON.stringify(log.slice(0, 100)));
  } catch {
    /* ignore */
  }
}

export function getEmailLog(): EmailLogEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(EMAIL_LOG_KEY);
    return raw ? (JSON.parse(raw) as EmailLogEntry[]) : [];
  } catch {
    return [];
  }
}

function formatAddress(o: Order): string {
  return [o.address1, o.address2, o.city, o.stateRegion, o.zip, o.country].filter(Boolean).join(", ");
}

function formatOrderLines(o: Order): string {
  return o.items.map((i) => `• ${i.name} × ${i.qty} — $${i.price * i.qty}`).join("\n");
}

async function postFormSubmit(payload: Record<string, string>): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch(FORM_SUBMIT_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ _captcha: "false", _template: "table", ...payload }),
    });
    const data = (await res.json().catch(() => ({}))) as { success?: string | boolean; message?: string };
    if (res.ok && (data.success === true || data.success === "true")) {
      return { ok: true };
    }
    return { ok: false, error: data.message ?? `HTTP ${res.status}` };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Network error" };
  }
}

async function postWeb3Forms(payload: Record<string, string>): Promise<{ ok: boolean; error?: string }> {
  if (!WEB3FORMS_KEY) return { ok: false, error: "No Web3Forms key" };
  try {
    const res = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ access_key: WEB3FORMS_KEY, ...payload }),
    });
    const data = (await res.json()) as { success?: boolean; message?: string };
    if (res.ok && data.success) return { ok: true };
    return { ok: false, error: data.message ?? `HTTP ${res.status}` };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Network error" };
  }
}

async function deliverEmail(options: {
  subject: string;
  body: string;
  customerEmail?: string;
  customerAutoresponse?: string;
}): Promise<{ ok: boolean; error?: string }> {
  const payload: Record<string, string> = {
    _subject: options.subject,
    message: options.body,
    _cc: STORE_EMAIL,
  };

  if (options.customerEmail && options.customerAutoresponse) {
    payload.email = options.customerEmail;
    payload._autoresponse = options.customerAutoresponse;
    payload._replyto = STORE_EMAIL;
  }

  if (WEB3FORMS_KEY) {
    const result = await postWeb3Forms({
      subject: options.subject,
      message: options.body,
      from_name: "Pulse Labs",
      to: NOTIFY_EMAIL,
      ...(options.customerEmail
        ? { email: options.customerEmail, autoresponse: options.customerAutoresponse ?? "" }
        : {}),
    });
    if (result.ok) return result;
  }

  return postFormSubmit(payload);
}

async function sendAndLog(
  to: string,
  subject: string,
  body: string,
  send: () => Promise<{ ok: boolean; error?: string }>,
): Promise<{ ok: boolean; error?: string }> {
  const preview = body.slice(0, 160);
  const result = await send();
  logEmail({
    to,
    subject,
    preview,
    status: result.ok ? "sent" : "failed",
    error: result.error,
  });
  return result;
}

/** Admin alert + customer confirmation when a new order is placed. */
export async function sendNewOrderEmails(order: Order): Promise<void> {
  const adminBody = [
    `New order ${order.orderId}`,
    ``,
    `Customer: ${order.fullName}`,
    `Email: ${order.email}`,
    `Phone: ${order.phone || "—"}`,
    `Ship to: ${formatAddress(order)}`,
    `Shipping: ${order.shippingLabel} ($${order.shippingPrice})`,
    ``,
    `Items:`,
    formatOrderLines(order),
    ``,
    `Subtotal: $${order.subtotal}`,
    order.discount > 0 ? `Discount (${order.promoCode}): −$${order.discount}` : "",
    `Total: $${order.grandTotal}`,
    order.affiliateCode ? `Affiliate: ${order.affiliateCode} ($${order.affiliateCommission?.toFixed(2)})` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const customerBody = [
    `Hi ${order.fullName.split(" ")[0] || "there"},`,
    ``,
    `Thanks for your order with Pulse Labs!`,
    ``,
    `Order: ${order.orderId}`,
    `Total: $${order.grandTotal}`,
    `Shipping: ${order.shippingLabel}`,
    ``,
    `Items:`,
    formatOrderLines(order),
    ``,
    `We'll email you when your order ships.`,
    ``,
    `— Pulse Labs`,
    STORE_EMAIL,
  ].join("\n");

  await sendAndLog(NOTIFY_EMAIL, `[Pulse Labs] New order ${order.orderId}`, adminBody, () =>
    deliverEmail({
      subject: `[Pulse Labs] New order ${order.orderId} — $${order.grandTotal}`,
      body: adminBody,
      customerEmail: order.email,
      customerAutoresponse: customerBody,
    }),
  );
}

/** Customer + admin copy when order status changes. */
export async function sendOrderStatusEmail(
  order: Order,
  status: OrderStatus,
): Promise<{ ok: boolean; error?: string }> {
  const tracking = order.trackingNumber ? `\nTracking: ${order.trackingNumber}` : "";

  let customerBody = "";
  let adminSubject = "";

  switch (status) {
    case "processing":
      customerBody = `Hi ${order.fullName.split(" ")[0] || "there"},\n\nYour order ${order.orderId} is being prepared for shipment.\n\n— Pulse Labs`;
      adminSubject = `[Pulse Labs] Order ${order.orderId} → Processing`;
      break;
    case "shipped":
      customerBody = `Hi ${order.fullName.split(" ")[0] || "there"},\n\nYour order ${order.orderId} has shipped via ${order.shippingLabel}.${tracking}\n\n— Pulse Labs`;
      adminSubject = `[Pulse Labs] Order ${order.orderId} → Shipped`;
      break;
    case "delivered":
      customerBody = `Hi ${order.fullName.split(" ")[0] || "there"},\n\nYour order ${order.orderId} has been marked delivered. Thanks for choosing Pulse Labs!\n\n— Pulse Labs`;
      adminSubject = `[Pulse Labs] Order ${order.orderId} → Delivered`;
      break;
    case "cancelled":
      customerBody = `Hi ${order.fullName.split(" ")[0] || "there"},\n\nYour order ${order.orderId} has been cancelled. Reply to this email if you have questions.\n\n— Pulse Labs`;
      adminSubject = `[Pulse Labs] Order ${order.orderId} → Cancelled`;
      break;
    default:
      return { ok: true };
  }

  const adminBody = `Order ${order.orderId} status updated to ${status}.\nCustomer: ${order.email}${tracking}`;

  return sendAndLog(order.email, adminSubject, adminBody, () =>
    deliverEmail({
      subject: adminSubject,
      body: adminBody,
      customerEmail: order.email,
      customerAutoresponse: customerBody,
    }),
  );
}

/** Admin alert for contact form submissions. */
export async function sendContactFormEmail(msg: Omit<ContactMessage, "id" | "date" | "read">): Promise<void> {
  const body = [
    `New contact message`,
    ``,
    `From: ${msg.name}`,
    `Email: ${msg.email}`,
    `Organization: ${msg.org || "—"}`,
    ``,
    msg.message,
  ].join("\n");

  await sendAndLog(NOTIFY_EMAIL, `[Pulse Labs] Contact from ${msg.name}`, body, () =>
    deliverEmail({
      subject: `[Pulse Labs] Contact from ${msg.name}`,
      body,
    }),
  );
}

export function emailConfigured(): boolean {
  return Boolean(NOTIFY_EMAIL);
}

/** Newsletter signup alert to admin. */
export async function sendNewsletterSignup(email: string): Promise<void> {
  const body = `New newsletter subscriber: ${email}`;
  await sendAndLog(NOTIFY_EMAIL, `[Pulse Labs] Newsletter signup`, body, () =>
    deliverEmail({
      subject: `[Pulse Labs] Newsletter signup — ${email}`,
      body,
    }),
  );
}
