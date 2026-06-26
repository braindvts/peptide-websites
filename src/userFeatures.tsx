import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

const RESTOCK_KEY = "pulse-labs-restock";
const NEWSLETTER_KEY = "pulse-labs-newsletter";
const THEME_KEY = "pulse-labs-theme";

function readJsonArray(key: string): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as string[]) : [];
  } catch {
    return [];
  }
}

function writeJsonArray(key: string, value: string[]) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore */
  }
}

type UserFeaturesContextValue = {
  theme: "light" | "dark";
  toggleTheme: () => void;
  subscribeRestock: (slug: string, email: string) => boolean;
  subscribeNewsletter: (email: string) => boolean;
};

const UserFeaturesContext = createContext<UserFeaturesContextValue | null>(null);

export function UserFeaturesProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    if (typeof window === "undefined") return "light";
    const stored = window.localStorage.getItem(THEME_KEY);
    if (stored === "dark" || stored === "light") return stored;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch {
      /* ignore */
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((t) => (t === "light" ? "dark" : "light"));
  }, []);

  const subscribeRestock = useCallback((slug: string, email: string): boolean => {
    const normalized = email.trim().toLowerCase();
    if (!normalized.includes("@")) return false;
    try {
      const raw = window.localStorage.getItem(RESTOCK_KEY);
      const map = raw ? (JSON.parse(raw) as Record<string, string[]>) : {};
      const list = map[slug] ?? [];
      if (!list.includes(normalized)) list.push(normalized);
      map[slug] = list;
      window.localStorage.setItem(RESTOCK_KEY, JSON.stringify(map));
      return true;
    } catch {
      return false;
    }
  }, []);

  const subscribeNewsletter = useCallback((email: string): boolean => {
    const normalized = email.trim().toLowerCase();
    if (!normalized.includes("@")) return false;
    const list = readJsonArray(NEWSLETTER_KEY);
    if (list.includes(normalized)) return true;
    list.push(normalized);
    writeJsonArray(NEWSLETTER_KEY, list);
    return true;
  }, []);

  const value = useMemo<UserFeaturesContextValue>(
    () => ({
      theme,
      toggleTheme,
      subscribeRestock,
      subscribeNewsletter,
    }),
    [theme, toggleTheme, subscribeRestock, subscribeNewsletter],
  );

  return <UserFeaturesContext.Provider value={value}>{children}</UserFeaturesContext.Provider>;
}

export function useUserFeatures(): UserFeaturesContextValue {
  const ctx = useContext(UserFeaturesContext);
  if (!ctx) throw new Error("useUserFeatures must be used within UserFeaturesProvider");
  return ctx;
}
