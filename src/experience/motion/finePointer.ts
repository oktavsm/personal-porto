const FINE_POINTER_QUERY = "(hover: hover) and (pointer: fine)";

/** Returns true on devices with a fine hovering pointer (mouse/trackpad, not touch-only). */
export function finePointer(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia(FINE_POINTER_QUERY).matches;
}
