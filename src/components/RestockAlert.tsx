import { useState } from "react";
import { useUserFeatures } from "@/userFeatures";

export function RestockAlert({ slug, productName }: { slug: string; productName: string }) {
  const { subscribeRestock } = useUserFeatures();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (subscribeRestock(slug, email)) setSent(true);
  }

  if (sent) {
    return (
      <p className="text-sm text-emerald-700">
        We&apos;ll email you when {productName} is back in stock.
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-2 sm:flex-row">
      <input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email for restock alert"
        className="min-h-10 flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none"
      />
      <button
        type="submit"
        className="shrink-0 rounded-full border border-foreground px-4 py-2 text-sm font-medium"
      >
        Notify me
      </button>
    </form>
  );
}
