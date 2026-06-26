import { peptides } from "@/data/peptides";

export type StockLevel = "in_stock" | "low_stock" | "out_of_stock";

export function getLotNumber(slug: string): string {
  let hash = 0;
  for (let i = 0; i < slug.length; i++) {
    hash = (hash * 31 + slug.charCodeAt(i)) >>> 0;
  }
  const serial = (hash % 9000) + 1000;
  return `PL-${serial}-${slug.slice(0, 3).toUpperCase()}`;
}

const stockOverrides: Record<string, StockLevel> = {
  hgh: "out_of_stock",
  semax: "low_stock",
};

export function getStock(slug: string): StockLevel {
  return stockOverrides[slug] ?? "in_stock";
}

export function findSlugByLot(lot: string): string | null {
  const normalized = lot.trim().toUpperCase();
  for (const p of peptides) {
    if (getLotNumber(p.slug).toUpperCase() === normalized) return p.slug;
  }
  return null;
}
