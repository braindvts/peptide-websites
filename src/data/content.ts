export type ContentSection = { heading?: string; paragraphs: string[] };

export type ContentPage = {
  title: string;
  description: string;
  sections: ContentSection[];
};

export const privacyContent: ContentPage = {
  title: "Privacy policy",
  description: "How Pulse Labs collects, uses, and protects your information.",
  sections: [
    {
      paragraphs: [
        "Pulse Labs (“we”, “us”) respects your privacy. This policy explains what data we collect when you use pulselabs.com and how we use it.",
      ],
    },
    {
      heading: "Information we collect",
      paragraphs: [
        "Account details (name, email) when you register or checkout.",
        "Order and shipping information required to fulfill purchases.",
        "Communications you send via our contact form or email.",
        "Usage data via analytics (pages visited, device type) when enabled.",
      ],
    },
    {
      heading: "How we use it",
      paragraphs: [
        "Process orders, send confirmations, and provide customer support.",
        "Operate our affiliate program for approved partners.",
        "Improve the site and send marketing emails only if you opt in.",
        "We do not sell your personal information to third parties.",
      ],
    },
    {
      heading: "Contact",
      paragraphs: ["Questions? Email pulselabs@gmail.com."],
    },
  ],
};

export const termsContent: ContentPage = {
  title: "Terms of service",
  description: "Terms governing use of the Pulse Labs website and products.",
  sections: [
    {
      paragraphs: [
        "By using this website you agree to these terms. Products sold by Pulse Labs are intended for laboratory research only — not for human or veterinary consumption.",
      ],
    },
    {
      heading: "Orders & payment",
      paragraphs: [
        "All orders are subject to acceptance and availability. Prices are listed in USD. We reserve the right to refuse or cancel orders.",
        "Payment is processed securely through our payment partners at checkout.",
      ],
    },
    {
      heading: "Research use only",
      paragraphs: [
        "Purchasers must be qualified researchers or institutions. You are responsible for compliance with local laws and regulations regarding research compounds.",
      ],
    },
    {
      heading: "Limitation of liability",
      paragraphs: [
        "Pulse Labs is not liable for misuse of products or damages arising from use contrary to research-only labeling.",
      ],
    },
  ],
};

export const faqContent: ContentPage = {
  title: "FAQ",
  description: "Frequently asked questions about ordering, shipping, storage, and COAs.",
  sections: [
    {
      heading: "Ordering",
      paragraphs: [
        "Q: How do I place an order? — Add items to cart, apply a promo code if you have one, and complete checkout.",
        "Q: Do you offer bulk pricing? — Yes. Use the contact form and select “Bulk / wholesale inquiry.”",
      ],
    },
    {
      heading: "Shipping",
      paragraphs: [
        "Q: How long does shipping take? — Standard 5–7 business days, two-day, or overnight at checkout.",
        "Q: Do you ship internationally? — Currently US only. Contact us for special arrangements.",
      ],
    },
    {
      heading: "Storage & reconstitution",
      paragraphs: [
        "Q: How should I store peptides? — Lyophilized at −20°C; reconstituted at 2–8°C, use within 30 days.",
        "Q: What diluent should I use? — Bacteriostatic water (0.9% benzyl alcohol) for most peptides.",
      ],
    },
    {
      heading: "COAs & testing",
      paragraphs: [
        "Q: Where is my COA? — Each product page links to the lot COA. Use Batch lookup with your lot number.",
        "Q: What tests do you run? — RP-HPLC, LC-MS identity, LAL endotoxin on applicable lots.",
      ],
    },
  ],
};

export const shippingContent: ContentPage = {
  title: "Shipping & returns",
  description: "Shipping tiers, delivery times, and return policy.",
  sections: [
    {
      heading: "Shipping options",
      paragraphs: [
        "Standard — $9 · 5–7 business days",
        "Two-day — $19 · 2 business days",
        "Overnight — $39 · next business day",
        "Orders placed before 2 PM PT ship same business day when in stock.",
      ],
    },
    {
      heading: "Packaging",
      paragraphs: [
        "Lyophilized vials are sealed and packed with protective materials. Sensitive lots may include insulated packaging.",
      ],
    },
    {
      heading: "Returns & damaged orders",
      paragraphs: [
        "Contact us within 48 hours of delivery with photos if your order arrives damaged or incorrect.",
        "We replace or refund verified issues at our discretion. Opened vials cannot be returned for safety reasons.",
      ],
    },
  ],
};

export const testingContent: ContentPage = {
  title: "Testing & quality",
  description: "How Pulse Labs verifies purity and documents every lot.",
  sections: [
    {
      paragraphs: [
        "Every peptide lot undergoes independent third-party analytical testing before release. We do not ship material without a matching certificate of analysis.",
      ],
    },
    {
      heading: "Four-way verification",
      paragraphs: [
        "1. RP-HPLC — purity quantification against reference standards.",
        "2. LC-MS — molecular weight and identity confirmation.",
        "3. LAL endotoxin — safety threshold testing where applicable.",
        "4. Visual & lyophilization QC — appearance, cake integrity, vial seal.",
      ],
    },
    {
      heading: "Batch traceability",
      paragraphs: [
        "Each vial label maps to a lot number. Enter your lot on our Batch lookup page to view the COA, test date, and purity result.",
      ],
    },
  ],
};

export const affiliatesContent: ContentPage = {
  title: "Affiliate program",
  description: "Earn commission by referring labs and researchers to Pulse Labs.",
  sections: [
    {
      paragraphs: [
        "Our affiliate program is invite-only. Approved partners receive a unique referral code and earn 10% commission on every referred order.",
      ],
    },
    {
      heading: "How it works",
      paragraphs: [
        "1. Apply via the contact page or request access from an existing partner.",
        "2. Once approved, log in to your account for your referral link and dashboard.",
        "3. Share your link — when someone purchases through it, commission is tracked automatically.",
        "4. Payouts are processed monthly for approved balances.",
      ],
    },
    {
      heading: "Apply",
      paragraphs: [
        "Contact us with your lab, audience, or business details. We review applications within 3–5 business days.",
      ],
    },
  ],
};
