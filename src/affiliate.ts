/** Commission rate paid to affiliates (10%). */
export const AFFILIATE_COMMISSION_RATE = 0.1;

/** Site owner — gets affiliate admin on the account page after login. */
export const ADMIN_EMAIL = "brianasome@gmail.com";
export const ADMIN_PASSWORD = "Brian812";

const APPROVED_KEY = "pulse-labs-affiliate-approved";

/** Optional seed emails (you can also add them from the admin page). */
export const AFFILIATE_SEED_EMAILS: string[] = [];

export function getApprovedEmails(): string[] {
  if (typeof window === "undefined") return [...AFFILIATE_SEED_EMAILS];
  try {
    const raw = window.localStorage.getItem(APPROVED_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed as string[];
    }
    if (AFFILIATE_SEED_EMAILS.length > 0) {
      window.localStorage.setItem(APPROVED_KEY, JSON.stringify(AFFILIATE_SEED_EMAILS));
      return [...AFFILIATE_SEED_EMAILS];
    }
    return [];
  } catch {
    return [];
  }
}

export function addApprovedEmail(email: string): boolean {
  const normalized = email.trim().toLowerCase();
  if (!normalized || !normalized.includes("@")) return false;
  const list = getApprovedEmails();
  if (list.some((e) => e.toLowerCase() === normalized)) return true;
  list.push(normalized);
  try {
    window.localStorage.setItem(APPROVED_KEY, JSON.stringify(list));
    return true;
  } catch {
    return false;
  }
}

export function removeApprovedEmail(email: string): void {
  const normalized = email.trim().toLowerCase();
  const list = getApprovedEmails().filter((e) => e.toLowerCase() !== normalized);
  try {
    window.localStorage.setItem(APPROVED_KEY, JSON.stringify(list));
  } catch {
    /* ignore */
  }
}

export function isAffiliateApproved(email: string): boolean {
  const normalized = email.trim().toLowerCase();
  return getApprovedEmails().some((e) => e.trim().toLowerCase() === normalized);
}

export function isAdminEmail(email: string): boolean {
  return email.trim().toLowerCase() === ADMIN_EMAIL.toLowerCase();
}

export function verifyAdminCredentials(email: string, password: string): boolean {
  return isAdminEmail(email) && password === ADMIN_PASSWORD;
}

export function getAllAffiliateProfiles(): AffiliateProfile[] {
  return Object.values(readRegistry());
}

export type AffiliateOrder = {
  orderId: string;
  amount: number;
  commission: number;
  date: string;
  paid?: boolean;
};

export type AffiliateProfile = {
  code: string;
  email: string;
  name: string;
  clicks: number;
  orders: AffiliateOrder[];
  totalEarned: number;
};

const REF_KEY = "pulse-labs-affiliate-ref";
const REGISTRY_KEY = "pulse-labs-affiliate-registry";

function readRegistry(): Record<string, AffiliateProfile> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(REGISTRY_KEY);
    return raw ? (JSON.parse(raw) as Record<string, AffiliateProfile>) : {};
  } catch {
    return {};
  }
}

function writeRegistry(registry: Record<string, AffiliateProfile>) {
  try {
    window.localStorage.setItem(REGISTRY_KEY, JSON.stringify(registry));
  } catch {
    /* ignore */
  }
}

export function generateAffiliateCode(name: string, email: string): string {
  const base =
    name
      .replace(/[^a-zA-Z]/g, "")
      .slice(0, 5)
      .toUpperCase() || "PULSE";
  let hash = 0;
  for (let i = 0; i < email.length; i++) {
    hash = (hash * 31 + email.charCodeAt(i)) >>> 0;
  }
  const suffix = (hash % 9000) + 1000;
  return `${base}${suffix}`;
}

export function ensureAffiliateProfile(name: string, email: string): AffiliateProfile | null {
  if (!isAffiliateApproved(email)) return null;

  const registry = readRegistry();
  const existing = Object.values(registry).find(
    (p) => p.email.toLowerCase() === email.toLowerCase(),
  );
  if (existing) return existing;

  let code = generateAffiliateCode(name, email);
  while (registry[code]) {
    code = `${code.slice(0, 8)}${Math.floor(Math.random() * 10)}`;
  }

  const profile: AffiliateProfile = {
    code,
    email,
    name,
    clicks: 0,
    orders: [],
    totalEarned: 0,
  };
  registry[code] = profile;
  writeRegistry(registry);
  return profile;
}

export function getAffiliateByEmail(email: string): AffiliateProfile | null {
  return (
    Object.values(readRegistry()).find((p) => p.email.toLowerCase() === email.toLowerCase()) ??
    null
  );
}

export function getAffiliateByCode(code: string): AffiliateProfile | null {
  return readRegistry()[code.trim().toUpperCase()] ?? null;
}

export function storeReferralCode(code: string) {
  const normalized = code.trim().toUpperCase();
  if (!normalized) return;
  try {
    window.sessionStorage.setItem(REF_KEY, normalized);
  } catch {
    /* ignore */
  }
  const registry = readRegistry();
  const profile = registry[normalized];
  if (profile) {
    profile.clicks += 1;
    registry[normalized] = profile;
    writeRegistry(registry);
  }
}

export function getStoredReferralCode(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.sessionStorage.getItem(REF_KEY);
  } catch {
    return null;
  }
}

export function recordAffiliateSale(
  orderId: string,
  amount: number,
): { code: string; commission: number } | null {
  const ref = getStoredReferralCode();
  if (!ref) return null;

  const registry = readRegistry();
  const profile = registry[ref];
  if (!profile) return null;

  const commission = Math.round(amount * AFFILIATE_COMMISSION_RATE * 100) / 100;
  profile.orders.unshift({
    orderId,
    amount,
    commission,
    date: new Date().toISOString(),
    paid: false,
  });
  profile.totalEarned = Math.round((profile.totalEarned + commission) * 100) / 100;
  registry[ref] = profile;
  writeRegistry(registry);
  return { code: ref, commission };
}

export function reverseAffiliateSale(orderId: string): boolean {
  const registry = readRegistry();
  let changed = false;

  for (const [code, profile] of Object.entries(registry)) {
    const match = profile.orders.find((o) => o.orderId === orderId);
    if (!match) continue;

    profile.orders = profile.orders.filter((o) => o.orderId !== orderId);
    profile.totalEarned = Math.max(
      0,
      Math.round((profile.totalEarned - match.commission) * 100) / 100,
    );
    registry[code] = profile;
    changed = true;
    break;
  }

  if (changed) writeRegistry(registry);
  return changed;
}

export function getReferralLink(code: string): string {
  if (typeof window === "undefined") return `/?ref=${code}`;
  return `${window.location.origin}/?ref=${code}`;
}

export function getUnpaidCommission(profile: AffiliateProfile): number {
  return profile.orders
    .filter((o) => !o.paid)
    .reduce((sum, o) => sum + o.commission, 0);
}

export function markCommissionPaid(code: string, orderId: string): void {
  const registry = readRegistry();
  const profile = registry[code.trim().toUpperCase()];
  if (!profile) return;
  profile.orders = profile.orders.map((o) =>
    o.orderId === orderId ? { ...o, paid: true } : o,
  );
  registry[profile.code] = profile;
  writeRegistry(registry);
}

export function markAllCommissionsPaid(code: string): void {
  const registry = readRegistry();
  const profile = registry[code.trim().toUpperCase()];
  if (!profile) return;
  profile.orders = profile.orders.map((o) => ({ ...o, paid: true }));
  registry[profile.code] = profile;
  writeRegistry(registry);
}

export function getTotalPendingPayouts(): number {
  return getAllAffiliateProfiles().reduce((sum, p) => sum + getUnpaidCommission(p), 0);
}
