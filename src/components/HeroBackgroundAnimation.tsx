const ORBS = [
  { x: "12%", y: "18%", size: 280, delay: 0 },
  { x: "78%", y: "12%", size: 220, delay: 2.5 },
  { x: "55%", y: "62%", size: 320, delay: 5 },
] as const;

const DRIFT_NODES = Array.from({ length: 24 }, (_, i) => ({
  left: `${4 + ((i * 41) % 92)}%`,
  top: `${6 + ((i * 29) % 88)}%`,
  size: 2 + (i % 4),
  delay: (i % 8) * 0.7,
  duration: 10 + (i % 5) * 2,
}));

export function HeroBackgroundAnimation() {
  return (
    <div className="hero-bg pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden>
      <style>{`
        @keyframes hero-grid-pan {
          0% { transform: translate(0, 0); }
          100% { transform: translate(32px, 32px); }
        }
        @keyframes hero-orb-drift {
          0%, 100% { transform: translate(0, 0) scale(1); opacity: 0.35; }
          50% { transform: translate(12px, -18px) scale(1.06); opacity: 0.55; }
        }
        @keyframes hero-node-float {
          0%, 100% { transform: translate(0, 0); opacity: 0.12; }
          50% { transform: translate(8px, -14px); opacity: 0.35; }
        }
        @keyframes hero-bond-fade {
          0%, 100% { opacity: 0.04; }
          50% { opacity: 0.12; }
        }
        @keyframes hero-shimmer {
          0% { transform: translateX(-120%) skewX(-12deg); opacity: 0; }
          30% { opacity: 0.04; }
          100% { transform: translateX(120%) skewX(-12deg); opacity: 0; }
        }
        .hero-bg .grid-layer {
          background-image:
            linear-gradient(to right, color-mix(in oklch, var(--foreground) 6%, transparent) 1px, transparent 1px),
            linear-gradient(to bottom, color-mix(in oklch, var(--foreground) 6%, transparent) 1px, transparent 1px);
          background-size: 48px 48px;
          animation: hero-grid-pan 24s linear infinite;
        }
        .hero-bg .orb {
          animation: hero-orb-drift 14s ease-in-out infinite;
        }
        .hero-bg .drift-node {
          animation: hero-node-float ease-in-out infinite;
        }
        .hero-bg .bond {
          animation: hero-bond-fade 6s ease-in-out infinite;
        }
        .hero-bg .shimmer {
          animation: hero-shimmer 12s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .hero-bg .grid-layer,
          .hero-bg .orb,
          .hero-bg .drift-node,
          .hero-bg .bond,
          .hero-bg .shimmer {
            animation: none !important;
          }
        }
      `}</style>

      <div className="grid-layer absolute inset-[-32px] opacity-60" />

      {ORBS.map((orb, i) => (
        <div
          key={i}
          className="orb absolute rounded-full bg-foreground/[0.03] blur-3xl"
          style={{
            left: orb.x,
            top: orb.y,
            width: orb.size,
            height: orb.size,
            animationDelay: `${orb.delay}s`,
          }}
        />
      ))}

      <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="none" viewBox="0 0 1000 600">
        {[
          [120, 80, 280, 140],
          [420, 220, 640, 180],
          [180, 360, 520, 420],
          [700, 120, 860, 280],
          [760, 400, 920, 480],
        ].map(([x1, y1, x2, y2], i) => (
          <line
            key={i}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            className="bond stroke-foreground"
            strokeWidth="1"
            style={{ animationDelay: `${i * 0.8}s` }}
          />
        ))}
      </svg>

      {DRIFT_NODES.map((node, i) => (
        <span
          key={i}
          className="drift-node absolute rounded-full bg-foreground"
          style={{
            left: node.left,
            top: node.top,
            width: node.size,
            height: node.size,
            animationDuration: `${node.duration}s`,
            animationDelay: `${node.delay}s`,
          }}
        />
      ))}

      <div className="shimmer absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-foreground/10 to-transparent" />

      <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-background to-transparent" />
      <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-background/80 to-transparent" />
    </div>
  );
}
