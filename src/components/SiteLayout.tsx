import { Link, useNavigate } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { useAuth, useCart } from "@/store";
import { trackSearch } from "@/routerLinks";
import { PaymentMethods } from "@/components/PaymentMethods";
import { ThemeToggle } from "@/components/ThemeToggle";

const mainNav = [
  { to: "/", label: "Home" },
  { to: "/catalog", label: "Catalog" },
  { to: "/science", label: "Science" },
  { to: "/blog", label: "Blog" },
  { to: "/contact", label: "Contact" },
] as const;

const footerShop = [
  { to: "/catalog", label: "Catalog" },
  { to: "/batch", label: "Batch lookup" },
  { to: "/track", label: "Track order" },
] as const;

const footerSupport = [
  { to: "/faq", label: "FAQ" },
  { to: "/shipping", label: "Shipping & returns" },
  { to: "/testing", label: "Testing & quality" },
  { to: "/sds", label: "SDS library" },
  { to: "/affiliates", label: "Affiliates" },
] as const;

const footerLegal = [
  { to: "/privacy", label: "Privacy" },
  { to: "/terms", label: "Terms" },
  { to: "/about", label: "About" },
] as const;

function HeaderSearch({ className = "" }: { className?: string }) {
  const navigate = useNavigate();
  const [term, setTerm] = useState("");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        navigate({ to: "/catalog", search: { q: term } });
      }}
      className={`relative ${className}`}
      role="search"
    >
      <svg
        viewBox="0 0 24 24"
        className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="11" cy="11" r="7" />
        <path d="m21 21-4.3-4.3" />
      </svg>
      <input
        type="search"
        value={term}
        onChange={(e) => setTerm(e.target.value)}
        placeholder="Search peptides…"
        aria-label="Search peptides"
        className="w-full rounded-full border border-border bg-muted/40 py-1.5 pl-8 pr-3 text-xs outline-none transition-all focus:border-foreground/40 focus:bg-background sm:w-40 sm:focus:w-56"
      />
    </form>
  );
}

function CartButton() {
  const { count } = useCart();
  return (
    <Link
      to="/cart"
      aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`}
      className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-border transition-colors hover:bg-muted"
    >
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
        <circle cx="8" cy="21" r="1" />
        <circle cx="19" cy="21" r="1" />
        <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
      </svg>
      {count > 0 && (
        <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-foreground px-1 text-[10px] font-semibold text-background">
          {count}
        </span>
      )}
    </Link>
  );
}

function ProfileButton() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  if (!user) {
    return (
      <Link
        to="/login"
        aria-label="Log in"
        className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border px-3 text-xs font-medium transition-colors hover:bg-muted"
      >
        <span className="text-sm leading-none">👤</span>
        Log in
      </Link>
    );
  }

  const initial = user.name.charAt(0).toUpperCase();

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="Account menu"
        aria-expanded={open}
        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-foreground bg-foreground text-sm font-semibold text-background transition-transform hover:scale-105"
      >
        {initial}
      </button>
      {open && (
        <>
          <button className="fixed inset-0 z-40 cursor-default" aria-hidden="true" tabIndex={-1} onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-11 z-50 w-48 rounded-xl border border-border bg-popover p-2 shadow-lg">
            <div className="px-2 py-1.5">
              <p className="truncate text-sm font-medium">{user.name}</p>
              <p className="truncate text-xs text-muted-foreground">{user.email}</p>
            </div>
            <div className="my-1 border-t border-border" />
            <Link to="/account" onClick={() => setOpen(false)} className="block rounded-md px-2 py-1.5 text-sm transition-colors hover:bg-muted">
              {user.isAdmin ? "Account & admin" : user.isAffiliate ? "Affiliate dashboard" : "My account"}
            </Link>
            <Link to="/track" search={trackSearch} onClick={() => setOpen(false)} className="block rounded-md px-2 py-1.5 text-sm transition-colors hover:bg-muted">
              Track order
            </Link>
            <Link to="/cart" onClick={() => setOpen(false)} className="block rounded-md px-2 py-1.5 text-sm transition-colors hover:bg-muted">
              My cart
            </Link>
            <button onClick={() => { logout(); setOpen(false); }} className="block w-full rounded-md px-2 py-1.5 text-left text-sm text-destructive transition-colors hover:bg-muted">
              Log out
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-4 sm:gap-4 sm:px-6">
        <Link to="/" className="font-display text-base whitespace-nowrap">
          Pulse Labs
        </Link>
        <nav className="hidden flex-wrap items-center justify-center gap-x-5 md:flex lg:gap-x-7">
          {mainNav.map((n) => (
            <Link key={n.to} to={n.to} className="text-sm text-muted-foreground transition-colors hover:text-foreground" activeProps={{ className: "text-sm text-foreground" }} activeOptions={{ exact: n.to === "/" }}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-1.5 sm:gap-2">
          <div className="hidden min-w-0 sm:block">
            <HeaderSearch />
          </div>
          <ThemeToggle />
          <CartButton />
          <ProfileButton />
        </div>
      </div>
      <div className="border-t border-border px-4 py-2 sm:hidden">
        <HeaderSearch />
      </div>
      <nav className="flex items-center gap-x-4 overflow-x-auto border-t border-border px-4 py-2 md:hidden sm:px-6">
        {mainNav.map((n) => (
          <Link key={n.to} to={n.to} className="whitespace-nowrap text-sm text-muted-foreground transition-colors hover:text-foreground" activeProps={{ className: "whitespace-nowrap text-sm text-foreground" }} activeOptions={{ exact: n.to === "/" }}>
            {n.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}

function FooterColumn({ title, links }: { title: string; links: readonly { to: string; label: string }[] }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">{title}</p>
      <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
        {links.map((l) => (
          <li key={l.to}>
            <Link to={l.to} className="transition-colors hover:text-foreground">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-32 border-t border-border">
      <div className="mx-auto max-w-5xl px-6 py-12">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <FooterColumn title="Shop" links={footerShop} />
          <FooterColumn title="Support" links={footerSupport} />
          <FooterColumn title="Legal" links={footerLegal} />
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Payments</p>
            <PaymentMethods className="mt-3" />
          </div>
        </div>
        <div className="mt-10 flex flex-col items-start justify-between gap-2 border-t border-border pt-6 text-xs text-muted-foreground md:flex-row md:items-center">
          <span>© {new Date().getFullYear()} Pulse Labs · Research-grade peptides</span>
          <a href="/sitemap.xml" className="hover:text-foreground">
            Sitemap
          </a>
        </div>
      </div>
    </footer>
  );
}

export function PageShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main>{children}</main>
      <SiteFooter />
    </div>
  );
}
