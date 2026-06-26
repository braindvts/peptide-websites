import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { PageShell } from "@/components/SiteLayout";
import { catalogSearch } from "@/routerLinks";
import { useAuth } from "@/store";

export const Route = createFileRoute("/login")({
  component: Login,
});

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email || !password) return;
    const ok = login(email, password, mode === "register" ? name : undefined);
    if (!ok) {
      setLoginError("Incorrect email or password.");
      return;
    }
    setLoginError("");
    navigate({ to: "/account" });
  }

  return (
    <PageShell>
      <section className="mx-auto flex max-w-md flex-col px-6 pt-32 pb-24">
        <div className="text-center">
          <span className="text-3xl">👤</span>
          <h1 className="mt-3 font-display text-3xl">
            {mode === "login" ? "Welcome back" : "Create your account"}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {mode === "login"
              ? "Log in to track orders and check out faster."
              : "Register to save your cart and order history."}
          </p>
        </div>

        <form onSubmit={onSubmit} className="mt-8 flex flex-col gap-4">
          {mode === "register" && (
            <label className="flex flex-col gap-1.5">
              <span className="text-xs uppercase tracking-wide text-muted-foreground">Name</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jane Researcher"
                className="rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none transition-colors focus:border-foreground/40 focus:ring-2 focus:ring-ring/30"
              />
            </label>
          )}
          <label className="flex flex-col gap-1.5">
            <span className="text-xs uppercase tracking-wide text-muted-foreground">Email</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@lab.com"
              className="rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none transition-colors focus:border-foreground/40 focus:ring-2 focus:ring-ring/30"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs uppercase tracking-wide text-muted-foreground">Password</span>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none transition-colors focus:border-foreground/40 focus:ring-2 focus:ring-ring/30"
            />
          </label>

          {loginError && <p className="text-xs text-destructive">{loginError}</p>}

          <button
            type="submit"
            className="mt-2 rounded-full border border-foreground bg-foreground py-3 text-sm font-medium text-background transition-all hover:-translate-y-0.5 hover:shadow-md"
          >
            {mode === "login" ? "Log in" : "Create account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          {mode === "login" ? "New here? " : "Already have an account? "}
          <button
            onClick={() => setMode(mode === "login" ? "register" : "login")}
            className="font-medium text-foreground underline underline-offset-4"
          >
            {mode === "login" ? "Create an account" : "Log in"}
          </button>
        </p>

        <Link to="/catalog" search={catalogSearch} className="mt-8 text-center text-xs text-muted-foreground hover:text-foreground">
          ← Back to catalog
        </Link>
      </section>
    </PageShell>
  );
}
