import { useState, type MouseEvent } from "react";
import { useCart } from "@/store";

type Props = {
  /** Visual style: solid (filled) or outline. */
  variant?: "solid" | "outline";
  className?: string;
  /** The product to add to the cart when clicked. */
  product?: { slug: string; name: string; price: number };
};

export function AddToCartButton({ variant = "solid", className = "", product }: Props) {
  const [added, setAdded] = useState(false);
  const { add } = useCart();

  function handleClick(e: MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (product) add(product);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
  }

  const base =
    "group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full px-4 py-2 text-xs font-medium shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:translate-y-0 active:scale-95";
  const styles =
    variant === "solid"
      ? "border border-foreground bg-foreground text-background"
      : "border border-foreground bg-background text-foreground hover:bg-muted";

  return (
    <button
      onClick={handleClick}
      aria-label={added ? "Added to cart" : "Add to cart"}
      data-added={added}
      className={`${base} ${styles} ${className}`}
    >
      <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-foreground/10 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full" />
      <span className="relative grid h-4 w-4 place-items-center">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-4 w-4 transition-all duration-300 group-hover:scale-110 group-data-[added=true]:scale-0 group-data-[added=true]:opacity-0"
          aria-hidden="true"
        >
          <circle cx="8" cy="21" r="1" />
          <circle cx="19" cy="21" r="1" />
          <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
        </svg>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="absolute h-4 w-4 scale-0 opacity-0 transition-all duration-300 group-data-[added=true]:scale-100 group-data-[added=true]:opacity-100"
          aria-hidden="true"
        >
          <path d="M20 6 9 17l-5-5" />
        </svg>
      </span>
      <span className="relative">{added ? "Added" : "Add to cart"}</span>
    </button>
  );
}
