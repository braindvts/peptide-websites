import { useEffect, useMemo, useRef, useState } from "react";

const SEQUENCE = "GEPPPGKPADDAGLV";
const RESIDUES = SEQUENCE.split("");
const SCRAMBLE_CHARS = "ACDEFGHIKLMNPQRSTVWY".split("");

type CharState = "pending" | "scrambling" | "locked";

function randomScramble(): string {
  return SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)] ?? "X";
}

/** Per-letter decode stream with scramble → lock animation */
function DecodeStream({
  activeIndex,
  onProgress,
}: {
  activeIndex: number;
  onProgress: (pct: number) => void;
}) {
  const [display, setDisplay] = useState<string[]>(() => RESIDUES.map(() => "·"));
  const [states, setStates] = useState<CharState[]>(() => RESIDUES.map(() => "pending"));
  const prevIndex = useRef(-1);

  useEffect(() => {
    onProgress(Math.round(((activeIndex + 1) / RESIDUES.length) * 100));
  }, [activeIndex, onProgress]);

  useEffect(() => {
    /* Reset when sequence loops */
    if (activeIndex === 0 && prevIndex.current > 0) {
      setDisplay(RESIDUES.map(() => "·"));
      setStates(RESIDUES.map(() => "pending"));
      prevIndex.current = 0;
      return;
    }
    prevIndex.current = activeIndex;

    /* Lock all previous letters immediately */
    setDisplay((prev) => {
      const next = [...prev];
      for (let i = 0; i < activeIndex; i++) next[i] = RESIDUES[i];
      return next;
    });
    setStates((prev) => {
      const next = [...prev];
      for (let i = 0; i < activeIndex; i++) next[i] = "locked";
      next[activeIndex] = "scrambling";
      return next;
    });

    let scrambleCount = 0;
    const maxScrambles = 10;
    const interval = setInterval(() => {
      scrambleCount++;
      setDisplay((prev) => {
        const next = [...prev];
        for (let i = 0; i < activeIndex; i++) next[i] = RESIDUES[i];
        next[activeIndex] =
          scrambleCount < maxScrambles ? randomScramble() : RESIDUES[activeIndex];
        return next;
      });
      if (scrambleCount >= maxScrambles) {
        clearInterval(interval);
        setStates((prev) => {
          const next = [...prev];
          next[activeIndex] = "locked";
          return next;
        });
      }
    }, 50);

    return () => clearInterval(interval);
  }, [activeIndex]);

  return (
    <div className="relative">
      {/* Sweep highlight */}
      <div
        className="decode-sweep pointer-events-none absolute inset-y-0 w-8 bg-gradient-to-r from-transparent via-foreground/10 to-transparent"
        style={{ left: `${(activeIndex / Math.max(RESIDUES.length - 1, 1)) * 88}%` }}
      />

      <p className="relative flex flex-wrap items-center justify-center gap-x-[0.35em] font-mono text-sm">
        {display.map((char, i) => {
          const state = states[i];
          const isActive = i === activeIndex;
          return (
            <span
              key={i}
              className={[
                "decode-char inline-block min-w-[0.65em] text-center transition-all duration-150",
                state === "locked" && "decode-char-locked text-foreground",
                state === "scrambling" && "decode-char-scramble font-bold text-foreground",
                state === "pending" && "text-foreground/15",
                isActive && state !== "pending" && "decode-char-active scale-125",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              {char}
            </span>
          );
        })}
        <span className="decode-cursor ml-0.5 inline-block h-4 w-0.5 bg-foreground align-middle" />
      </p>
    </div>
  );
}

/** Helix node positions on a 3D ring projected to 2D */
function useHelixNodes(count: number, phase: number) {
  return useMemo(() => {
    return Array.from({ length: count }, (_, i) => {
      const t = i / count;
      const angle = t * Math.PI * 4 + phase;
      const x = 50 + Math.cos(angle) * 38;
      const y = 50 + Math.sin(angle) * 22 + (t - 0.5) * 28;
      const z = Math.sin(angle);
      const scale = 0.55 + (z + 1) * 0.28;
      const opacity = 0.25 + (z + 1) * 0.38;
      return { x, y, scale, opacity, label: RESIDUES[i] ?? "•", i };
    });
  }, [count, phase]);
}

export function PeptideChainAnimation({ className = "" }: { className?: string }) {
  const [phase, setPhase] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [progress, setProgress] = useState(0);

  const nodes = useHelixNodes(RESIDUES.length, phase);

  /* Rotate helix */
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setPhase((p) => p + dt * 0.55);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  /* Cycle active residue */
  useEffect(() => {
    const cycle = window.setInterval(() => {
      setActiveIndex((i) => (i + 1) % RESIDUES.length);
    }, 900);
    return () => clearInterval(cycle);
  }, []);

  return (
    <div
      className={`relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-border bg-background ${className}`}
      aria-hidden
    >
      <style>{`
        @keyframes helix-ring-spin {
          to { transform: rotate(360deg); }
        }
        @keyframes helix-ring-spin-rev {
          to { transform: rotate(-360deg); }
        }
        @keyframes helix-pulse {
          0%, 100% { opacity: 0.35; transform: scale(1); }
          50% { opacity: 0.9; transform: scale(1.08); }
        }
        @keyframes helix-scan {
          0% { top: 8%; opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { top: 88%; opacity: 0; }
        }
        @keyframes helix-data-blink {
          0%, 100% { opacity: 0.4; }
          50% { opacity: 1; }
        }
        @keyframes decode-scramble {
          0%, 100% { opacity: 1; transform: translateY(0); }
          25% { opacity: 0.5; transform: translateY(-2px); }
          50% { opacity: 1; transform: translateY(1px); }
          75% { opacity: 0.6; transform: translateY(-1px); }
        }
        @keyframes decode-lock-pop {
          0% { transform: scale(1.4); opacity: 0.5; }
          60% { transform: scale(0.92); }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes decode-sweep {
          0%, 100% { opacity: 0.3; }
          50% { opacity: 0.8; }
        }
        @keyframes decode-cursor-blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
        @keyframes decode-bar-pulse {
          0%, 100% { box-shadow: 0 0 0 0 color-mix(in oklch, var(--foreground) 20%, transparent); }
          50% { box-shadow: 0 0 8px 1px color-mix(in oklch, var(--foreground) 15%, transparent); }
        }
        .helix-ring-a { animation: helix-ring-spin 18s linear infinite; }
        .helix-ring-b { animation: helix-ring-spin-rev 26s linear infinite; }
        .helix-scan-line { animation: helix-scan 4.5s ease-in-out infinite; }
        .helix-active-node { animation: helix-pulse 0.9s ease-in-out infinite; }
        .helix-live-dot { animation: helix-data-blink 1.2s ease-in-out infinite; }
        .decode-char-scramble { animation: decode-scramble 0.12s linear infinite; }
        .decode-char-locked { animation: decode-lock-pop 0.35s ease-out forwards; }
        .decode-char-active { animation: decode-bar-pulse 0.9s ease-in-out infinite; }
        .decode-sweep { animation: decode-sweep 0.9s ease-in-out infinite; transition: left 0.5s cubic-bezier(0.2, 0.7, 0.2, 1); }
        .decode-cursor { animation: decode-cursor-blink 0.8s step-end infinite; }
        @media (prefers-reduced-motion: reduce) {
          .helix-ring-a, .helix-ring-b, .helix-scan-line, .helix-active-node, .helix-live-dot,
          .decode-char-scramble, .decode-char-locked, .decode-char-active, .decode-sweep, .decode-cursor {
            animation: none !important;
          }
        }
      `}</style>

      {/* Background rings */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div className="helix-ring-a absolute h-[72%] w-[72%] rounded-full border border-dashed border-foreground/10" />
        <div className="helix-ring-b absolute h-[52%] w-[52%] rounded-full border border-foreground/15" />
        <div className="absolute h-28 w-28 rounded-full border border-foreground/20 bg-foreground/[0.03]" />
      </div>

      {/* Vertical scan beam */}
      <div className="helix-scan-line pointer-events-none absolute left-0 right-0 h-px bg-gradient-to-r from-transparent via-foreground/50 to-transparent shadow-[0_0_12px_rgba(0,0,0,0.15)]" />

      {/* 3D helix nodes */}
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid meet">
        <defs>
          <radialGradient id="helix-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="currentColor" stopOpacity="0.12" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="100" height="100" fill="url(#helix-glow)" className="text-foreground" />

        {/* Connect adjacent nodes */}
        {nodes.slice(0, -1).map((node, i) => {
          const next = nodes[i + 1];
          const active = i === activeIndex || i + 1 === activeIndex;
          return (
            <line
              key={`bond-${i}`}
              x1={node.x}
              y1={node.y}
              x2={next.x}
              y2={next.y}
              stroke="currentColor"
              strokeWidth={active ? 0.35 : 0.15}
              opacity={active ? 0.7 : 0.2}
              className="text-foreground transition-all duration-300"
            />
          );
        })}

        {nodes.map((node) => {
          const active = node.i === activeIndex;
          const r = 2.2 * node.scale * (active ? 1.35 : 1);
          return (
            <g key={node.i} className={active ? "helix-active-node" : ""}>
              {active && (
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={r + 2.5}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="0.2"
                  opacity="0.5"
                  className="text-foreground"
                />
              )}
              <circle
                cx={node.x}
                cy={node.y}
                r={r}
                fill="currentColor"
                opacity={active ? 1 : node.opacity}
                className="text-foreground"
              />
              {active && (
                <text
                  x={node.x}
                  y={node.y - r - 2.5}
                  textAnchor="middle"
                  fontSize="3.2"
                  fontWeight="700"
                  fill="currentColor"
                  className="font-mono text-foreground"
                >
                  {node.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {/* HUD corners */}
      <div className="pointer-events-none absolute left-4 top-4 font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
        <div className="helix-live-dot flex items-center gap-1.5">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-foreground" />
          Helix scan active
        </div>
        <div className="mt-1 tabular-nums">
          Residue {String(activeIndex + 1).padStart(2, "0")}/{RESIDUES.length}
        </div>
      </div>

      <div className="pointer-events-none absolute right-4 top-4 text-right font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
        <div>BPC-157 fragment</div>
        <div className="mt-1 tabular-nums">MW 1419.5 Da</div>
      </div>

      {/* Live sequence decoder */}
      <div className="absolute inset-x-0 bottom-0 border-t border-border/80 bg-background/95 px-4 py-3 backdrop-blur-md">
        <div className="mb-2 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-foreground opacity-40" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-foreground" />
            </span>
            Decoding sequence
          </div>
          <span className="font-mono text-[9px] tabular-nums text-muted-foreground">{progress}%</span>
        </div>

        {/* Segment progress bar */}
        <div className="mb-2.5 flex gap-0.5">
          {RESIDUES.map((_, i) => (
            <div
              key={i}
              className={`h-0.5 flex-1 rounded-full transition-all duration-300 ${
                i < activeIndex
                  ? "bg-foreground"
                  : i === activeIndex
                    ? "bg-foreground/70 decode-bar-pulse"
                    : "bg-foreground/10"
              }`}
            />
          ))}
        </div>

        <DecodeStream activeIndex={activeIndex} onProgress={setProgress} />
      </div>
    </div>
  );
}
