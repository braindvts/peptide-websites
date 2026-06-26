export type Testimonial = {
  quote: string;
  name: string;
  org: string;
};

export const testimonials: Testimonial[] = [
  {
    quote:
      "COAs match every lot we've received. HPLC purity has been consistent across six orders — our lab reorders monthly.",
    name: "Dr. Sarah Chen",
    org: "Pacific Research Lab",
  },
  {
    quote:
      "Fast cold-chain delivery and responsive support. The batch lookup tool makes our documentation process straightforward.",
    name: "Marcus Webb",
    org: "Webb Bioanalytics",
  },
  {
    quote:
      "We switched from two suppliers to Pulse Labs for metabolic peptides. Purity reports are third-party verified — exactly what we need.",
    name: "Elena Rodriguez",
    org: "Rodriguez Lab, UCSD",
  },
];
