import { useState } from "react";
import { useUserFeatures } from "@/userFeatures";
import { sendNewsletterSignup } from "@/email";

export function NewsletterSignup({ compact = false }: { compact?: boolean }) {
  const { subscribeNewsletter } = useUserFeatures();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "ok" | "err">("idle");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!subscribeNewsletter(email)) {
      setStatus("err");
      return;
    }
    try {
      await sendNewsletterSignup(email);
    } catch {
      /* saved locally */
    }
    setStatus("ok");
    setEmail("");
  }

  return (
    <div className={compact ? "" : "rounded-2xl border border-border bg-muted/30 p-6"}>
      {!compact && (
        <>
          <h2 className="font-display text-xl">Research updates</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            New compounds, restocks, and promo codes — no spam.
          </p>
        </>
      )}
      <form onSubmit={onSubmit} className={`flex flex-col gap-2 sm:flex-row ${compact ? "" : "mt-4"}`}>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setStatus("idle");
          }}
          placeholder="you@lab.com"
          className="min-h-11 flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-foreground/40"
        />
        <button
          type="submit"
          className="shrink-0 rounded-full border border-foreground bg-foreground px-5 py-2.5 text-sm font-medium text-background"
        >
          Subscribe
        </button>
      </form>
      {status === "ok" && <p className="mt-2 text-xs text-emerald-700">You&apos;re subscribed.</p>}
      {status === "err" && <p className="mt-2 text-xs text-destructive">Enter a valid email.</p>}
    </div>
  );
}
