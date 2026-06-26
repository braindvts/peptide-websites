import type { ReactNode } from "react";

function Card({ label, children }: { label: string; children: ReactNode }) {
  return (
    <span
      title={label}
      aria-label={label}
      className="inline-flex h-8 w-[52px] items-center justify-center rounded-md border border-border bg-white px-1.5 shadow-sm"
    >
      {children}
    </span>
  );
}

function Visa() {
  return (
    <svg viewBox="0 0 48 16" className="h-3.5 w-auto" role="img" aria-label="Visa">
      <text
        x="24"
        y="13"
        textAnchor="middle"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="700"
        fontStyle="italic"
        fontSize="14"
        letterSpacing="0.5"
        fill="#1a1f71"
      >
        VISA
      </text>
    </svg>
  );
}

function Amex() {
  return (
    <svg viewBox="0 0 48 30" className="h-6 w-auto" role="img" aria-label="American Express">
      <rect width="48" height="30" rx="3" fill="#2e77bb" />
      <text
        x="24"
        y="13"
        textAnchor="middle"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="700"
        fontSize="7"
        fill="#ffffff"
      >
        AMERICAN
      </text>
      <text
        x="24"
        y="22"
        textAnchor="middle"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="700"
        fontSize="7"
        fill="#ffffff"
      >
        EXPRESS
      </text>
    </svg>
  );
}

function Discover() {
  return (
    <svg viewBox="0 0 64 16" className="h-3 w-auto" role="img" aria-label="Discover">
      <text
        x="0"
        y="13"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="700"
        fontSize="12"
        fill="#111827"
      >
        DISC
      </text>
      <circle cx="40" cy="9" r="5.5" fill="#f37021" />
      <text
        x="47"
        y="13"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="700"
        fontSize="12"
        fill="#111827"
      >
        VER
      </text>
    </svg>
  );
}

function ApplePay() {
  return (
    <svg viewBox="0 0 40 24" className="h-4 w-auto" role="img" aria-label="Apple Pay">
      <path
        d="M9.93 6.36c.45-.55.76-1.31.68-2.07-.65.03-1.45.43-1.92.98-.42.49-.79 1.27-.69 2.01.73.06 1.47-.37 1.93-.92zm.67 1.06c-1.06-.06-1.96.6-2.47.6-.51 0-1.29-.57-2.12-.55-1.09.02-2.1.63-2.66 1.61-1.13 1.96-.29 4.86.81 6.45.54.78 1.18 1.66 2.02 1.63.81-.03 1.12-.52 2.1-.52.98 0 1.25.52 2.11.5.87-.01 1.42-.79 1.96-1.58.61-.9.86-1.78.88-1.82-.02-.01-1.69-.65-1.71-2.58-.02-1.62 1.32-2.39 1.38-2.43-.76-1.11-1.93-1.24-2.34-1.27z"
        fill="#000000"
      />
      <text
        x="16"
        y="17"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="600"
        fontSize="11"
        fill="#000000"
      >
        Pay
      </text>
    </svg>
  );
}

function PayPal() {
  return (
    <svg viewBox="0 0 60 16" className="h-3 w-auto" role="img" aria-label="PayPal">
      <text x="0" y="13" fontFamily="Arial, Helvetica, sans-serif" fontWeight="700" fontStyle="italic" fontSize="13" fill="#003087">
        Pay
      </text>
      <text x="27" y="13" fontFamily="Arial, Helvetica, sans-serif" fontWeight="700" fontStyle="italic" fontSize="13" fill="#009cde">
        Pal
      </text>
    </svg>
  );
}

const METHODS: { label: string; Logo: () => ReactNode }[] = [
  { label: "Visa", Logo: Visa },
  { label: "American Express", Logo: Amex },
  { label: "Discover", Logo: Discover },
  { label: "Apple Pay", Logo: ApplePay },
  { label: "PayPal", Logo: PayPal },
];

export function PaymentMethods({ className = "" }: { className?: string }) {
  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      {METHODS.map(({ label, Logo }) => (
        <Card key={label} label={label}>
          <Logo />
        </Card>
      ))}
    </div>
  );
}
