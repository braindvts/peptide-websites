import type { StockLevel } from "@/data/peptideMeta";

const LABEL: Record<StockLevel, string> = {
  in_stock: "In stock",
  low_stock: "Low stock",
  out_of_stock: "Out of stock",
};

const STYLE: Record<StockLevel, string> = {
  in_stock: "border-emerald-600/30 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300",
  low_stock: "border-amber-600/30 bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300",
  out_of_stock: "border-border bg-muted text-muted-foreground",
};

export function StockBadge({ stock, className = "" }: { stock: StockLevel; className?: string }) {
  return (
    <span
      className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide ${STYLE[stock]} ${className}`}
    >
      {LABEL[stock]}
    </span>
  );
}
