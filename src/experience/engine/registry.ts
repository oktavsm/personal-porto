import type { ChapterMeta, ChapterModule } from "./types";

export function toChapterMetas(modules: readonly ChapterModule[]): ChapterMeta[] {
  return modules.map(({ id, label, act, surface, steps, transition, anchors }) => ({
    id,
    label,
    act,
    surface,
    steps: Math.max(1, steps),
    transition,
    anchors,
  }));
}

export function findChapterIndexByHash(modules: readonly ChapterMeta[], rawHash: string): number {
  const clean = rawHash.replace(/^#/, "").trim();
  if (!clean) return -1;
  return modules.findIndex((item) => item.id === clean || item.anchors?.includes(clean));
}
