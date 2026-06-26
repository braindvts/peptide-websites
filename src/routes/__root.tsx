import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Link, Outlet, createRootRouteWithContext } from "@tanstack/react-router";
import { AgeGate } from "@/components/AgeGate";
import { AffiliateRefTracker } from "@/components/AffiliateRefTracker";
import { Analytics } from "@/components/Analytics";
import { LiveChat } from "@/components/LiveChat";
import { catalogSearch } from "@/routerLinks";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="font-display text-7xl">404</h1>
        <h2 className="mt-4 text-xl font-semibold">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          That page doesn&apos;t exist. Try the catalog or batch lookup.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to="/" className="rounded-full border border-foreground px-4 py-2 text-sm font-medium hover:bg-foreground hover:text-background">
            Home
          </Link>
          <Link to="/catalog" search={catalogSearch} className="rounded-full border border-border px-4 py-2 text-sm font-medium hover:bg-muted">
            Catalog
          </Link>
          <Link to="/batch" className="rounded-full border border-border px-4 py-2 text-sm font-medium hover:bg-muted">
            Batch lookup
          </Link>
        </div>
      </div>
    </div>
  );
}
export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
});

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <Analytics />
      <LiveChat />
      <AgeGate>
        <AffiliateRefTracker />
        <Outlet />
      </AgeGate>
    </QueryClientProvider>
  );}
