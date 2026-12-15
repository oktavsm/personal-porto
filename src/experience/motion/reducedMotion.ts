import { useEffect, useState } from "react";

const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

/** Returns true when animations are permitted (prefers-reduced-motion is not reduce). */
export function motionAllowed(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return true;
  }
  return !window.matchMedia(REDUCED_QUERY).matches;
}

/** Returns 0.001 when reduced motion is active, otherwise 1. */
export function durationScale(): number {
  return motionAllowed() ? 1 : 0.001;
}

/** React hook that stays reactive to OS reduced-motion preference changes. */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() => !motionAllowed());

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return undefined;
    }

    const mediaQuery = window.matchMedia(REDUCED_QUERY);
    const update = () => setReduced(mediaQuery.matches);
    update();

    if (typeof mediaQuery.addEventListener === "function") {
      mediaQuery.addEventListener("change", update);
      return () => mediaQuery.removeEventListener("change", update);
    }

    mediaQuery.addListener(update);
    return () => mediaQuery.removeListener(update);
  }, []);

  return reduced;
}
