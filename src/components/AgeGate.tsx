import { useState, useEffect, type ReactNode } from "react";

const STORAGE_KEY = "proxima_age_verified";

export function AgeGate({ children }: { children: ReactNode }) {
  const [verified, setVerified] = useState<boolean | null>(null);

  useEffect(() => {
    try {
      const ok = localStorage.getItem(STORAGE_KEY) === "true";
      setVerified(ok);
    } catch {
      setVerified(false);
    }
  }, []);

  if (verified === null) {
    return null;
  }

  if (verified) {
    return <>{children}</>;
  }

  return <AgeGateOverlay onVerify={() => setVerified(true)} />;
}

function AgeGateOverlay({ onVerify }: { onVerify: () => void }) {
  const [denied, setDenied] = useState(false);

  const confirmAge = () => {
    try {
      localStorage.setItem(STORAGE_KEY, "true");
    } catch {
      // ignore
    }
    onVerify();
  };

  if (denied) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background px-6">
        <div className="max-w-sm text-center">
          <h1 className="font-display text-3xl">Access denied.</h1>
          <p className="mt-4 text-sm text-muted-foreground">
            You must be 21 or older to enter this site.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background px-6">
      <div className="max-w-sm text-center">
        <h1 className="font-display text-3xl">Age verification.</h1>
        <p className="mt-4 text-sm text-muted-foreground">
          This site contains information intended for individuals 21 years of age or older.
        </p>
        <p className="mt-1 text-sm text-muted-foreground">Please confirm your age to continue.</p>
        <div className="mt-8 flex justify-center gap-4">
          <button
            onClick={confirmAge}
            className="rounded-md bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90"
          >
            Yes, I am 21+
          </button>
          <button
            onClick={() => setDenied(true)}
            className="rounded-md border border-border px-6 py-2.5 text-sm font-medium text-foreground transition hover:bg-accent"
          >
            No
          </button>
        </div>
      </div>
    </div>
  );
}
