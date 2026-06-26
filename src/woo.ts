/**
 * WooCommerce integration config.
 *
 * This site is the storefront; WooCommerce processes the actual payment,
 * records the order, and sends the confirmation email.
 *
 * HOW TO FINISH SETUP (once your WooCommerce store is live):
 *   1. Replace WOO_STORE_URL below with your real store URL.
 *   2. Replace each 0 in WOO_PRODUCT_IDS with the matching WooCommerce
 *      product ID (find it in WordPress admin → Products; the ID shows
 *      in the product list or in the URL when editing a product).
 *   3. For multi-item carts to transfer in one click, install a free
 *      "add multiple products to cart via URL" snippet/plugin in WooCommerce
 *      (single-item Buy buttons work without it).
 */

// ⬇️ REPLACE THIS with your real WooCommerce store URL when ready.
export const WOO_STORE_URL = "https://YOUR-WOOCOMMERCE-STORE.com";

// ⬇️ REPLACE the 0s with the real WooCommerce product IDs for each peptide.
export const WOO_PRODUCT_IDS: Record<string, number> = {
  retatrutide: 0,
  "cjc-1295-no-dac": 0,
  tesamorelin: 0,
  "bpc-157": 0,
  "tb-500": 0,
  glow: 0,
  klow: 0,
  "ghk-cu": 0,
  "mt-1": 0,
  "mt-2": 0,
  "mots-c": 0,
  ipamorelin: 0,
  hgh: 0,
  semax: 0,
  "bac-water": 0,
};

/** True once you've replaced the placeholder store URL. */
export function wooConfigured(): boolean {
  return !WOO_STORE_URL.includes("YOUR-WOOCOMMERCE-STORE");
}

type CartLine = { slug: string; qty: number };

/**
 * Builds a WooCommerce cart URL that adds the given items, then sends the
 * customer to the Woo cart/checkout to pay.
 */
export function buildWooCartUrl(items: CartLine[]): string {
  const base = WOO_STORE_URL.replace(/\/$/, "");
  const mapped = items
    .map((i) => ({ id: WOO_PRODUCT_IDS[i.slug], qty: i.qty }))
    .filter((x) => x.id && x.id > 0);

  if (mapped.length === 0) return `${base}/cart/`;
  if (mapped.length === 1) {
    return `${base}/cart/?add-to-cart=${mapped[0].id}&quantity=${mapped[0].qty}`;
  }
  const ids = mapped.map((m) => m.id).join(",");
  return `${base}/cart/?add-to-cart=${ids}`;
}

/** Builds a single-product WooCommerce add-to-cart URL (for "Buy now"). */
export function buildWooBuyUrl(slug: string, qty = 1): string {
  const base = WOO_STORE_URL.replace(/\/$/, "");
  const id = WOO_PRODUCT_IDS[slug];
  if (!id || id <= 0) return `${base}/cart/`;
  return `${base}/cart/?add-to-cart=${id}&quantity=${qty}`;
}
