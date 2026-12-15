import type { Dir } from "./types";

const EDGE_TOLERANCE = 2;

export function canScrollInside(el: HTMLElement | null | undefined, dir: Dir): boolean {
  if (!el) return false;
  if (el.scrollHeight <= el.clientHeight + EDGE_TOLERANCE) return false;

  if (dir > 0) {
    return el.scrollTop + el.clientHeight < el.scrollHeight - EDGE_TOLERANCE;
  }

  return el.scrollTop > EDGE_TOLERANCE;
}
