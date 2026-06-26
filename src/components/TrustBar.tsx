export function TrustBar({ className = "" }: { className?: string }) {
  const items = [
    "Independent HPLC testing",
    "COA every lot",
    "Secure checkout",
    "US shipping",
  ];

  return (
    <div
      className={`flex flex-wrap items-center justify-center gap-x-4 gap-y-2 rounded-xl border border-border bg-muted/30 px-4 py-3 text-xs text-muted-foreground ${className}`}
    >
      {items.map((item) => (
        <span key={item} className="flex items-center gap-1.5">
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-foreground" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M20 6 9 17l-5-5" />
          </svg>
          {item}
        </span>
      ))}
    </div>
  );
}
