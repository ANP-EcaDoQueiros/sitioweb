const cachePrefix = "parque-eca-content:";

export const readContentCache = <T>(key: string, fallback: T): T => {
  if (typeof window === "undefined") return fallback;

  try {
    const cached = window.localStorage.getItem(`${cachePrefix}${key}`);
    if (!cached) return fallback;
    return { ...fallback, ...JSON.parse(cached) };
  } catch {
    return fallback;
  }
};

export const writeContentCache = <T>(key: string, value: T) => {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(`${cachePrefix}${key}`, JSON.stringify(value));
  } catch {
    // Cache is only a visual optimization; Supabase remains the source of truth.
  }
};
