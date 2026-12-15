const FLAG_STORAGE_KEY = "xp:flag";

/**
 * Resolves whether the revamped experience layout is enabled.
 * Priority: `?experience=1|0` query override (persisted in sessionStorage) -> `VITE_EXPERIENCE === "1"`.
 */
export function experienceEnabled(search?: string): boolean {
  const query = search ?? (typeof window !== "undefined" ? window.location.search : "");
  const params = new URLSearchParams(query);
  const override = params.get("experience");

  if (override === "1" || override === "0") {
    try {
      window.sessionStorage.setItem(FLAG_STORAGE_KEY, override);
    } catch {
      // Ignore storage errors in restricted browsing contexts
    }
    return override === "1";
  }

  try {
    const stored = window.sessionStorage.getItem(FLAG_STORAGE_KEY);
    if (stored === "1") return true;
    if (stored === "0") return false;
  } catch {
    // Ignore storage errors
  }

  return import.meta.env.VITE_EXPERIENCE === "1";
}
