import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import type { ChapterMeta, Dir } from "./types";

export type StageSnapshot = {
  index: number;
  step: number;
  dir: Dir;
  phase: "idle" | "moving";
  mode: "chapters" | "document";
};

export type StageRegistration = {
  chapters: ChapterMeta[];
  turnAfterId?: string;
  goTo: (index: number, step?: number, source?: "rail" | "menu" | "hash" | "ui") => void;
  goToId: (idOrAnchor: string, step?: number, source?: "rail" | "menu" | "hash" | "ui") => boolean;
  next: (source?: "wheel" | "touch" | "key" | "ui") => void;
  prev: (source?: "wheel" | "touch" | "key" | "ui") => void;
  setMode: (mode: "chapters" | "document") => void;
};

export type StageContextValue = StageSnapshot & {
  chapters: ChapterMeta[];
  hasStage: boolean;
  turnAfterId?: string;
  menuOpen: boolean;
  setMenuOpen: (open: boolean) => void;
  loaderActive: boolean;
  setLoaderActive: (active: boolean) => void;
  ledOn: boolean;
  setLedOn: (on: boolean) => void;
  pageLabel: string;
  goTo: (index: number, step?: number, source?: "rail" | "menu" | "hash" | "ui") => void;
  goToId: (idOrAnchor: string, step?: number, source?: "rail" | "menu" | "hash" | "ui") => boolean;
  next: (source?: "wheel" | "touch" | "key" | "ui") => void;
  prev: (source?: "wheel" | "touch" | "key" | "ui") => void;
  setMode: (mode: "chapters" | "document") => void;
  toggleMode: () => void;
  registerStage: (stage: StageRegistration | null) => void;
  setSnapshot: (snap: StageSnapshot) => void;
};

const ROUTE_LABELS: Record<string, string> = {
  "/": "Story",
  "/projects": "Projects",
  "/experiences": "Experiences",
  "/lead-self": "Lead Self",
  "/articles": "Articles",
  "/resume": "Resume",
  "/systems": "Systems",
  "/contact": "Contact",
};

function resolvePageLabel(pathname: string): string {
  if (ROUTE_LABELS[pathname]) return ROUTE_LABELS[pathname];
  if (pathname.startsWith("/projects/")) return "Project Detail";
  if (pathname.startsWith("/experiences/")) return "Experience Detail";
  if (pathname.startsWith("/articles/")) return "Article";
  return "Portfolio";
}

export const StageContext = createContext<StageContextValue | null>(null);

export function StageProvider({ children }: { children: ReactNode }) {
  const location = useLocation();
  const stageRef = useRef<StageRegistration | null>(null);
  const [chapters, setChapters] = useState<ChapterMeta[]>([]);
  const [turnAfterId, setTurnAfterId] = useState<string | undefined>(undefined);
  const [hasStage, setHasStage] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [loaderActive, setLoaderActive] = useState(false);
  const [ledOn, setLedOn] = useState(true);
  const [snapshot, setSnapshot] = useState<StageSnapshot>({
    index: 0,
    step: 0,
    dir: 1,
    phase: "idle",
    mode: "chapters",
  });

  const registerStage = useCallback((reg: StageRegistration | null) => {
    stageRef.current = reg;
    if (reg) {
      setChapters(reg.chapters);
      setTurnAfterId(reg.turnAfterId);
      setHasStage(true);
    } else {
      setChapters([]);
      setTurnAfterId(undefined);
      setHasStage(false);
    }
  }, []);

  const goTo = useCallback((index: number, step?: number, source?: "rail" | "menu" | "hash" | "ui") => {
    stageRef.current?.goTo(index, step, source);
  }, []);

  const goToId = useCallback((idOrAnchor: string, step?: number, source?: "rail" | "menu" | "hash" | "ui") => {
    return stageRef.current?.goToId(idOrAnchor, step, source) ?? false;
  }, []);

  const next = useCallback((source?: "wheel" | "touch" | "key" | "ui") => {
    stageRef.current?.next(source);
  }, []);

  const prev = useCallback((source?: "wheel" | "touch" | "key" | "ui") => {
    stageRef.current?.prev(source);
  }, []);

  const setMode = useCallback((mode: "chapters" | "document") => {
    stageRef.current?.setMode(mode);
  }, []);

  const toggleMode = useCallback(() => {
    const target = snapshot.mode === "chapters" ? "document" : "chapters";
    stageRef.current?.setMode(target);
  }, [snapshot.mode]);

  const pageLabel = resolvePageLabel(location.pathname);

  const value = useMemo<StageContextValue>(
    () => ({
      ...snapshot,
      chapters,
      hasStage,
      turnAfterId,
      menuOpen,
      setMenuOpen,
      loaderActive,
      setLoaderActive,
      ledOn,
      setLedOn,
      pageLabel,
      goTo,
      goToId,
      next,
      prev,
      setMode,
      toggleMode,
      registerStage,
      setSnapshot,
    }),
    [
      chapters,
      goTo,
      goToId,
      hasStage,
      ledOn,
      loaderActive,
      menuOpen,
      next,
      pageLabel,
      prev,
      registerStage,
      setMode,
      snapshot,
      toggleMode,
      turnAfterId,
    ],
  );

  return <StageContext.Provider value={value}>{children}</StageContext.Provider>;
}

export function useStage() {
  const ctx = useContext(StageContext);
  if (!ctx) {
    throw new Error("useStage must be used inside StageProvider");
  }
  return ctx;
}
