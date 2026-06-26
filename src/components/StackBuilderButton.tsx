import { peptides } from "@/data/peptides";
import { useCart } from "@/store";

export function StackBuilderButton({
  slug,
  stackWith,
  className = "",
}: {
  slug: string;
  stackWith?: string[];
  className?: string;
}) {
  const { add } = useCart();

  if (!stackWith?.length) return null;

  function addStack() {
    const slugs = stackWith ?? [];
    const main = peptides.find((p) => p.slug === slug);
    if (main) add({ slug: main.slug, name: main.name, price: main.price });
    for (const s of slugs) {
      const p = peptides.find((x) => x.slug === s);
      if (p) add({ slug: p.slug, name: p.name, price: p.price });
    }
  }

  return (
    <button
      type="button"
      onClick={addStack}
      className={`rounded-full border border-border px-4 py-2 text-sm font-medium transition-colors hover:bg-muted ${className}`}
    >
      Add full stack to cart ({(stackWith?.length ?? 0) + 1})
    </button>
  );
}
