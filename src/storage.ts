// A preview on the same origin must not change a reader’s answers or bookmarks.
export const storageKey = (key: string) => (import.meta.env.VITE_BETA === "1" ? "bio.beta." : "bio.") + key;

export const store = {
  get<T>(key: string, fallback: T): T {
    try {
      const v = localStorage.getItem(storageKey(key));
      return v ? (JSON.parse(v) as T) : fallback;
    } catch {
      return fallback;
    }
  },
  set(key: string, value: unknown): void {
    try {
      localStorage.setItem(storageKey(key), JSON.stringify(value));
    } catch {
      // Private browsing or file:// restrictions: progress just isn't kept.
    }
  },
};
