export const SITE = {
  name: "Pulse Labs",
  tagline: "Research-Grade Peptides",
  url: "https://pulselabs.com",
  description:
    "Pharmaceutical-grade peptides — HPLC tested, COA per lot, cold-chain shipping for research laboratories.",
  ogImage: "/og-pulse-labs.png",
} as const;

export function pageHead(title: string, description?: string) {
  const fullTitle = title === SITE.name ? `${SITE.name} — ${SITE.tagline}` : `${title} · ${SITE.name}`;
  const desc = description ?? SITE.description;
  return {
    meta: [
      { title: fullTitle },
      { name: "description", content: desc },
      { property: "og:title", content: fullTitle },
      { property: "og:description", content: desc },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: SITE.name },
    ],
  };
}
