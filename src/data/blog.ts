export type BlogPost = {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  body: string[];
};

export const blogPosts: BlogPost[] = [
  {
    slug: "understanding-peptide-purity",
    title: "Understanding peptide purity & HPLC",
    date: "2026-03-01",
    excerpt: "What HPLC purity numbers mean, how we test every lot, and what to look for on a COA.",
    body: [
      "High-performance liquid chromatography (HPLC) is the gold standard for verifying peptide purity. At Pulse Labs, every lot is tested at ≥99% where specified, with chromatograms available on request.",
      "A valid COA should list lot number, test date, methods used (RP-HPLC, LC-MS), endotoxin (LAL), and identity confirmation. We publish lot-level certificates so your lab can trace every vial.",
      "When comparing suppliers, ask for third-party testing — not just in-house QC. Independent verification is what separates research-grade material from unverified powder.",
    ],
  },
  {
    slug: "stacking-bpc-tb500",
    title: "Research stacks: BPC-157 & TB-500",
    date: "2026-02-15",
    excerpt: "Why labs often pair these two compounds in tissue-repair studies — and how our GLOW blend fits in.",
    body: [
      "BPC-157 and TB-500 are frequently studied together because they target complementary repair pathways — gut/tendon integrity vs. actin regulation and angiogenesis.",
      "Our GLOW blend combines GHK-Cu, BPC-157, and TB-500 for researchers running combined remodeling protocols. Always match doses to your study design.",
      "Use bacteriostatic water for reconstitution and store lyophilized material at −20°C until use.",
    ],
  },
  {
    slug: "cold-chain-shipping",
    title: "Cold-chain shipping explained",
    date: "2026-01-20",
    excerpt: "How we pack, ship, and protect lyophilized peptides from our lab to yours.",
    body: [
      "Lyophilized peptides are stable at room temperature for short transit windows, but we still pack with insulated materials and ship quickly to minimize heat exposure.",
      "Standard shipping is 5–7 business days; two-day and overnight options are available at checkout. Orders placed before 2 PM PT ship same business day when inventory allows.",
      "On arrival, transfer vials to −20°C storage until reconstitution.",
    ],
  },
];

export function getBlogPost(slug: string): BlogPost | undefined {
  return blogPosts.find((p) => p.slug === slug);
}
