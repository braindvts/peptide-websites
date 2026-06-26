import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  ensureAffiliateProfile,
  isAdminEmail,
  isAffiliateApproved,
  verifyAdminCredentials,
} from "@/affiliate";
import { getPromoPercent } from "@/admin";
import { UserFeaturesProvider } from "@/userFeatures";

/* ------------------------------- Cart ------------------------------- */

export type CartItem = {
  slug: string;
  name: string;
  price: number;
  qty: number;
};

export type Promo = { code: string; percent: number };

type CartContextValue = {
  items: CartItem[];
  count: number;
  total: number;
  promo: Promo | null;
  discount: number;
  applyPromo: (code: string) => boolean;
  removePromo: () => void;
  add: (item: { slug: string; name: string; price: number }) => void;
  remove: (slug: string) => void;
  setQty: (slug: string, qty: number) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

const CART_KEY = "pulse-labs-cart";
const PROMO_KEY = "pulse-labs-promo";

function readCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CartItem[]) : [];
  } catch {
    return [];
  }
}

function readPromo(): Promo | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(PROMO_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Promo;
    return getPromoPercent(parsed.code) !== null ? parsed : null;
  } catch {
    return null;
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(readCart);
  const [promo, setPromo] = useState<Promo | null>(readPromo);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_KEY, JSON.stringify(items));
    } catch {
      /* ignore quota / availability errors */
    }
  }, [items]);

  useEffect(() => {
    try {
      if (promo) window.localStorage.setItem(PROMO_KEY, JSON.stringify(promo));
      else window.localStorage.removeItem(PROMO_KEY);
    } catch {
      /* ignore */
    }
  }, [promo]);

  const applyPromo = useCallback((code: string): boolean => {
    const normalized = code.trim().toUpperCase();
    const percent = getPromoPercent(normalized);
    if (percent) {
      setPromo({ code: normalized, percent });
      return true;
    }
    return false;
  }, []);

  const removePromo = useCallback(() => setPromo(null), []);

  const add = useCallback((item: { slug: string; name: string; price: number }) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.slug === item.slug);
      if (existing) {
        return prev.map((i) => (i.slug === item.slug ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { ...item, qty: 1 }];
    });
  }, []);

  const remove = useCallback((slug: string) => {
    setItems((prev) => prev.filter((i) => i.slug !== slug));
  }, []);

  const setQty = useCallback((slug: string, qty: number) => {
    setItems((prev) =>
      qty <= 0
        ? prev.filter((i) => i.slug !== slug)
        : prev.map((i) => (i.slug === slug ? { ...i, qty } : i)),
    );
  }, []);

  const clear = useCallback(() => {
    setItems([]);
    setPromo(null);
  }, []);

  const value = useMemo<CartContextValue>(() => {
    const count = items.reduce((sum, i) => sum + i.qty, 0);
    const total = items.reduce((sum, i) => sum + i.qty * i.price, 0);
    const discount = promo ? Math.round((total * promo.percent) / 100) : 0;
    return {
      items,
      count,
      total,
      promo,
      discount,
      applyPromo,
      removePromo,
      add,
      remove,
      setQty,
      clear,
    };
  }, [items, promo, applyPromo, removePromo, add, remove, setQty, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}

/* ------------------------------- Auth ------------------------------- */

export type User = {
  name: string;
  email: string;
  isAffiliate: boolean;
  affiliateCode: string | null;
  isAdmin: boolean;
};

type AuthContextValue = {
  user: User | null;
  login: (email: string, password: string, name?: string) => boolean;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

const AUTH_KEY = "pulse-labs-user";

function readUser(): User | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(AUTH_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<User> & { email: string; name: string };
    if (!parsed.email || !parsed.name) return null;
    const approved = isAffiliateApproved(parsed.email);
    const affiliate = approved ? ensureAffiliateProfile(parsed.name, parsed.email) : null;
    return {
      email: parsed.email,
      name: parsed.name,
      isAffiliate: approved,
      affiliateCode: affiliate?.code ?? null,
      isAdmin: parsed.isAdmin === true,
    };
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(readUser);

  useEffect(() => {
    try {
      if (user) window.localStorage.setItem(AUTH_KEY, JSON.stringify(user));
      else window.localStorage.removeItem(AUTH_KEY);
    } catch {
      /* ignore */
    }
  }, [user]);

  const login = useCallback((email: string, password: string, name?: string): boolean => {
    const normalized = email.trim();
    const isAdmin = verifyAdminCredentials(normalized, password);
    if (isAdminEmail(normalized) && !isAdmin) return false;

    const derived = name?.trim() || normalized.split("@")[0] || "Researcher";
    const approved = isAffiliateApproved(normalized);
    const affiliate = approved ? ensureAffiliateProfile(derived, normalized) : null;
    setUser({
      email: normalized,
      name: derived,
      isAffiliate: approved,
      affiliateCode: affiliate?.code ?? null,
      isAdmin,
    });
    return true;
  }, []);

  const logout = useCallback(() => setUser(null), []);

  const value = useMemo<AuthContextValue>(() => ({ user, login, logout }), [user, login, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

/* --------------------------- Combined wrapper --------------------------- */

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <UserFeaturesProvider>
      <AuthProvider>
        <CartProvider>{children}</CartProvider>
      </AuthProvider>
    </UserFeaturesProvider>
  );
}
