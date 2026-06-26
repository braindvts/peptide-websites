import { testimonials } from "@/data/testimonials";

export function Testimonials() {
  return (
    <section className="mx-auto max-w-5xl px-6 py-16">
      <h2 className="text-center font-display text-2xl">Trusted by research labs</h2>
      <ul className="mt-10 grid gap-6 md:grid-cols-3">
        {testimonials.map((t) => (
          <li key={t.name} className="rounded-2xl border border-border bg-card p-6">
            <p className="text-sm leading-relaxed text-foreground/85">&ldquo;{t.quote}&rdquo;</p>
            <p className="mt-4 text-sm font-medium">{t.name}</p>
            <p className="text-xs text-muted-foreground">{t.org}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
