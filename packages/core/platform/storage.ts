import type { StorageAdapter } from "../types/storage";

/** SSR-safe localStorage. Works in both Next.js (SSR) and Electron (always client). */
export const defaultStorage: StorageAdapter = {
  getItem: (k) =>
    typeof window !== "undefined" ? localStorage.getItem(k) : null,
  setItem: (k, v) => {
    if (typeof window !== "undefined") localStorage.setItem(k, v);
  },
  removeItem: (k) => {
    if (typeof window !== "undefined") localStorage.removeItem(k);
  },
  keys: () => {
    if (typeof window === "undefined") return [];
    // Enumerate via the Storage contract (length + key(i)) rather than
    // Object.keys: the vitest-setup in-memory Storage keeps entries in a
    // private Map, so its method names — not the stored keys — are what is
    // enumerable on the instance. Real jsdom/browsers expose both routes.
    return Array.from(
      { length: localStorage.length },
      (_, i) => localStorage.key(i) ?? "",
    );
  },
};
