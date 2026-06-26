import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AdminDashboard } from "@/components/AdminDashboard";
import { OrderHistory } from "@/components/OrderHistory";
import { catalogSearch } from "@/routerLinks";
import { PageShell } from "@/components/SiteLayout";
import {
  AFFILIATE_COMMISSION_RATE,
  getAffiliateByEmail,
  getReferralLink,
  type AffiliateProfile,
} from "@/affiliate";
import { useAuth } from "@/store";

export const Route = createFileRoute("/account")({
  component: Account,
});

function Account() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<AffiliateProfile | null>(null);
  const [copied, setCopied] = useState<"code" | "link" | null>(null);
  const linkRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!user) {
      navigate({ to: "/login" });
      return;
    }
    if (user.isAffiliate) {
      setProfile(getAffiliateByEmail(user.email));
    } else {
      setProfile(null);
    }
  }, [user, navigate]);

  async function copyText(text: string, kind: "code" | "link") {
    let ok = false;
    try {
      if (window.isSecureContext && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        ok = true;
      }
    } catch {
      ok = false;
    }
    if (!ok && linkRef.current) {
      linkRef.current.focus();
      linkRef.current.select();
      try {
        ok = document.execCommand("copy");
      } catch {
        ok = false;
      }
    }
    if (ok) {
      setCopied(kind);
      window.setTimeout(() => setCopied(null), 2500);
    }
  }

  if (!user) return null;

  return (
    <PageShell>
      <section className={`mx-auto px-6 pt-32 pb-24 ${user.isAdmin ? "max-w-5xl" : "max-w-3xl"}`}>
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
            {user.isAdmin ? "Site admin" : user.isAffiliate ? "Approved affiliate" : "My account"}
          </p>
          <h1 className="mt-2 font-display text-4xl">
            {user.isAdmin ? "Account & admin" : user.isAffiliate ? "Affiliate dashboard" : "My account"}
          </h1>
          <p className="mt-2 text-muted-foreground">Signed in as {user.email}</p>
        </div>

        {user.isAdmin && (
          <div className="mt-10">
            <AdminDashboard />
          </div>
        )}

        <div className={user.isAdmin ? "mt-10" : "mt-10"}>
          <OrderHistory email={user.email} />
        </div>

        {!user.isAffiliate && !user.isAdmin && (
          <div className="mt-10 rounded-2xl border border-border bg-muted/30 p-6">
            <h2 className="font-display text-lg">Affiliate program</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              The affiliate program is invite-only. Only approved partners receive a referral code
              and commission dashboard. If you&apos;d like to join, contact us with your lab or
              business details.
            </p>
            <Link
              to="/contact"
              className="mt-5 inline-flex rounded-full border border-foreground px-5 py-2 text-sm font-medium transition-colors hover:bg-foreground hover:text-background"
            >
              Apply for affiliate access
            </Link>
          </div>
        )}

        {user.isAffiliate && !profile && (
          <p className="mt-10 text-muted-foreground">Loading affiliate dashboard…</p>
        )}

        {user.isAffiliate && profile && (
          <AffiliateDashboard
            userName={user.name}
            profile={profile}
            copied={copied}
            linkRef={linkRef}
            onCopy={copyText}
            className={user.isAdmin ? "mt-10" : "mt-10"}
          />
        )}

        <div className="mt-8 flex flex-wrap gap-4">
          <Link to="/catalog" search={catalogSearch} className="text-sm text-muted-foreground hover:text-foreground">
            Browse catalog →
          </Link>
          <Link to="/cart" className="text-sm text-muted-foreground hover:text-foreground">
            View cart →
          </Link>
        </div>
      </section>
    </PageShell>
  );
}

function AffiliateDashboard({
  userName,
  profile,
  copied,
  linkRef,
  onCopy,
  className,
}: {
  userName: string;
  profile: AffiliateProfile;
  copied: "code" | "link" | null;
  linkRef: React.RefObject<HTMLInputElement | null>;
  onCopy: (text: string, kind: "code" | "link") => void;
  className?: string;
}) {
  const referralLink = getReferralLink(profile.code);
  const commissionPct = Math.round(AFFILIATE_COMMISSION_RATE * 100);
  const orderCount = profile.orders.length;
  const totalSales = profile.orders.reduce((s, o) => s + o.amount, 0);

  return (
    <div className={className}>
      {className?.includes("mt-10") && (
        <h2 className="mb-6 font-display text-xl">Your affiliate dashboard</h2>
      )}
      <p className="text-muted-foreground">
        {userName} · Earn {commissionPct}% on every referred order
      </p>

      <dl className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          ["Link clicks", profile.clicks],
          ["Orders", orderCount],
          ["Total sales", `$${totalSales}`],
          ["Your commission", `$${profile.totalEarned.toFixed(2)}`],
        ].map(([label, value]) => (
          <div key={label as string} className="rounded-xl border border-border p-4">
            <dt className="text-xs uppercase tracking-wide text-muted-foreground">{label}</dt>
            <dd className="mt-1 font-display text-2xl tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-10 rounded-2xl border border-border p-6">
        <h3 className="font-display text-xl">Your affiliate code</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Share your link. When someone buys through it, you earn {commissionPct}% commission.
        </p>

        <div className="mt-5 flex min-h-12 overflow-hidden rounded-xl border border-foreground">
          <span className="flex flex-1 items-center justify-center bg-muted/40 px-4 font-mono text-lg font-semibold tracking-widest">
            {profile.code}
          </span>
          <button
            type="button"
            onClick={() => onCopy(profile.code, "code")}
            className="touch-manipulation border-l border-border px-5 text-sm font-medium active:bg-muted"
          >
            {copied === "code" ? "Copied!" : "Copy"}
          </button>
        </div>

        <p className="mt-5 text-xs uppercase tracking-wide text-muted-foreground">Your referral link</p>
        <div className="mt-2 flex min-h-12 overflow-hidden rounded-xl border border-border">
          <input
            ref={linkRef}
            readOnly
            value={referralLink}
            onClick={(e) => e.currentTarget.select()}
            className="min-w-0 flex-1 touch-manipulation bg-transparent px-4 py-3 text-sm outline-none"
          />
          <button
            type="button"
            onClick={() => onCopy(referralLink, "link")}
            className="shrink-0 touch-manipulation border-l border-border px-5 text-sm font-medium active:bg-muted"
          >
            {copied === "link" ? "Copied!" : "Copy link"}
          </button>
        </div>
      </div>

      <div className="mt-10">
        <h3 className="font-display text-xl">Commission history</h3>
        {profile.orders.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">
            No sales yet. Share your link — when someone buys, it shows up here.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-border border-y border-border">
            {profile.orders.map((o) => (
              <li key={o.orderId} className="flex items-center justify-between gap-4 py-4 text-sm">
                <div>
                  <p className="font-medium">{o.orderId}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(o.date).toLocaleDateString()} · Order ${o.amount}
                  </p>
                </div>
                <span className="font-medium tabular-nums text-emerald-700">
                  +${o.commission.toFixed(2)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
