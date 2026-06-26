import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageShell } from "@/components/SiteLayout";
import { addMessage } from "@/admin";
import { sendContactFormEmail } from "@/email";
import { pageHead } from "@/seo";

const INQUIRY_TYPES = [
  { value: "general", label: "General question" },
  { value: "bulk", label: "Bulk / wholesale" },
  { value: "technical", label: "Technical / COA" },
  { value: "affiliate", label: "Affiliate application" },
] as const;

export const Route = createFileRoute("/contact")({
  head: () => pageHead("Contact", "Reach Pulse Labs for bulk orders, technical questions, and affiliate applications."),
  component: Contact,
});

function Contact() {
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [inquiryType, setInquiryType] = useState<string>("general");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending) return;
    setSending(true);
    const form = e.currentTarget;
    const data = new FormData(form);
    const typeLabel = INQUIRY_TYPES.find((t) => t.value === inquiryType)?.label ?? "General";
    const body = String(data.get("message") ?? "");
    const msg = {
      name: String(data.get("name") ?? ""),
      email: String(data.get("email") ?? ""),
      org: String(data.get("org") ?? ""),
      message: `[${typeLabel}]\n\n${body}`,
    };    addMessage(msg);
    try {
      await sendContactFormEmail(msg);
    } catch {
      /* saved in admin even if email fails */
    }
    setSending(false);
    setSent(true);
  }

  return (
    <PageShell>
      <section className="mx-auto grid max-w-3xl gap-16 px-6 pt-32 pb-24 md:grid-cols-2">
        <div>
          <h1 className="font-display text-4xl">Contact.</h1>
          <p className="mt-4 text-sm text-muted-foreground">
            Bulk quantities, custom synthesis, or technical questions.
          </p>
          <dl className="mt-10 space-y-5 text-sm">
            {[
              ["Email", "pulselabs@gmail.com"],
              ["Hours", "Mon–Fri · 9–18 PT"],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="text-muted-foreground">{k}</dt>
                <dd className="mt-0.5">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <form onSubmit={onSubmit}>
          {sent ? (
            <div className="flex h-full min-h-[300px] flex-col justify-center">
              <h3 className="font-display text-2xl">Message received.</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                A chemist will reply within one business day.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              <div>
                <label className="text-xs text-muted-foreground">Inquiry type</label>
                <select
                  value={inquiryType}
                  onChange={(e) => setInquiryType(e.target.value)}
                  className="mt-1 w-full border-b border-border bg-transparent py-2 text-sm outline-none focus:border-foreground"
                >
                  {INQUIRY_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>
              {[                { l: "Name", n: "name", t: "text" },
                { l: "Email", n: "email", t: "email" },
                { l: "Organization", n: "org", t: "text" },
              ].map((f) => (
                <div key={f.n}>
                  <label className="text-xs text-muted-foreground">{f.l}</label>
                  <input
                    required
                    type={f.t}
                    name={f.n}
                    className="mt-1 w-full border-b border-border bg-transparent py-2 text-foreground outline-none transition focus:border-foreground"
                  />
                </div>
              ))}
              <div>
                <label className="text-xs text-muted-foreground">Message</label>
                <textarea
                  required
                  rows={4}
                  name="message"
                  className="mt-1 w-full border-b border-border bg-transparent py-2 text-foreground outline-none transition focus:border-foreground"
                />
              </div>
              <button
                type="submit"
                disabled={sending}
                className="rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:opacity-60"
              >
                {sending ? "Sending…" : "Send message"}
              </button>
            </div>
          )}
        </form>
      </section>
    </PageShell>
  );
}
