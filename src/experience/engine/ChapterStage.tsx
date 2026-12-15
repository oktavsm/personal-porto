import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { gsap, useGSAP } from "../motion/gsap";
import { durationScale, useReducedMotion } from "../motion/reducedMotion";
import { reduce, createInitialState } from "./chapterMachine";
import { createInputIntent } from "./inputIntent";
import { findChapterIndexByHash, toChapterMetas } from "./registry";
import { useStage } from "./StageContext";
import { runBump, runChapterTransition } from "./transitions/chapterTransition";
import type { ChapterModule, Dir, EngineState, Intent } from "./types";
import styles from "./ChapterStage.module.css";

const MODE_STORAGE_KEY = "xp:mode";

function isCompactViewport(): boolean {
  if (typeof window === "undefined") return false;
  return window.innerWidth < 900 || window.innerHeight < 620;
}

function readStoredMode(reduced: boolean): "chapters" | "document" {
  if (reduced || isCompactViewport()) return "document";
  try {
    const saved = window.localStorage.getItem(MODE_STORAGE_KEY);
    if (saved === "document" || saved === "chapters") return saved;
  } catch {
    // Ignore storage error
  }
  return "chapters";
}

type ChapterStageProps = {
  modules: ChapterModule[];
  turnAfterId?: string;
  onSceneChange?: (chapterId: string, step: number, dur: number) => void;
};

export function ChapterStage({ modules, turnAfterId, onSceneChange }: ChapterStageProps) {
  const location = useLocation();
  const reduced = useReducedMotion();
  const stageCtx = useStage();
  const { registerStage, setSnapshot } = stageCtx;
  const stageRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<(HTMLElement | null)[]>([]);
  const scrollerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const activeTimelineRef = useRef<gsap.core.Timeline | null>(null);
  const inputRef = useRef<ReturnType<typeof createInputIntent> | null>(null);
  const [liveText, setLiveText] = useState("");
  const [movingPair, setMovingPair] = useState<[number, number] | null>(null);

  const metas = useMemo(() => toChapterMetas(modules), [modules]);
  const initialIndex = useMemo(() => {
    const idx = findChapterIndexByHash(metas, location.hash);
    return idx >= 0 ? idx : 0;
  }, [metas, location.hash]);

  const [engine, setEngine] = useState<EngineState>(() =>
    createInitialState(initialIndex, readStoredMode(reduced)),
  );
  const engineRef = useRef(engine);
  engineRef.current = engine;

  const menuOpenRef = useRef(stageCtx.menuOpen);
  menuOpenRef.current = stageCtx.menuOpen;

  const { contextSafe } = useGSAP({ scope: stageRef });

  const announce = useCallback(
    (idx: number, st: number) => {
      const ch = metas[idx];
      if (!ch) return;
      const part = ch.steps > 1 ? `, part ${st + 1} of ${ch.steps}` : "";
      setLiveText(`Chapter ${idx + 1} of ${metas.length}: ${ch.label}${part}`);
    },
    [metas],
  );

  const syncBodyAttributes = useCallback(
    (idx: number, mode: "chapters" | "document") => {
      const ch = metas[idx];
      if (ch) {
        document.body.dataset.surface = ch.surface;
      }
      document.documentElement.classList.toggle("xp-chapters", mode === "chapters");
      document.documentElement.classList.toggle("xp-doc-mode", mode === "document");
    },
    [metas],
  );

  const dispatchIntent = useMemo(
    () =>
      contextSafe((intent: Intent, fromKeyboard = false) => {
        const current = engineRef.current;
        const { state: nextState, effect } = reduce(current, intent, metas);
        engineRef.current = nextState;
        setEngine(nextState);

        if (intent.type === "setMode") {
          try {
            window.localStorage.setItem(MODE_STORAGE_KEY, intent.mode);
          } catch {
            // Ignore storage error
          }
          syncBodyAttributes(nextState.index, nextState.mode);
          if (nextState.mode === "document") {
            const target = sectionRefs.current[nextState.index];
            target?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
          }
          return;
        }

        if (nextState.mode === "document" && intent.type === "goTo") {
          const target = sectionRefs.current[nextState.index];
          target?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
          announce(nextState.index, nextState.step);
          return;
        }

        if (effect.kind === "none") return;

        const D = durationScale();

        if (effect.kind === "bump") {
          runBump(scrollerRefs.current[nextState.index], effect.dir, D);
          return;
        }

        if (effect.kind === "step") {
          const mod = modules[effect.index];
          const root = sectionRefs.current[effect.index];
          activeTimelineRef.current?.kill();

          const tl = gsap.timeline({
            onComplete: () => {
              inputRef.current?.disarm();
              announce(effect.index, effect.to);
              dispatchIntent({ type: "settled" });
            },
          });

          if (mod?.step && root) {
            mod.step({ tl, dir: effect.dir, root, D, at: 0, step: effect.to });
          }
          tl.to({}, { duration: 0.12 * D });
          activeTimelineRef.current = tl;
          onSceneChange?.(metas[effect.index].id, effect.to, 1.05 * D);
          return;
        }

        if (effect.kind === "chapter") {
          const fromEl = sectionRefs.current[effect.from];
          const toEl = sectionRefs.current[effect.to];
          const toScroller = scrollerRefs.current[effect.to];
          if (toScroller) {
            toScroller.scrollTop = effect.dir > 0 ? 0 : toScroller.scrollHeight;
          }

          if (!fromEl || !toEl) {
            dispatchIntent({ type: "settled" });
            return;
          }

          activeTimelineRef.current?.kill();
          setMovingPair([effect.from, effect.to]);
          syncBodyAttributes(effect.to, nextState.mode);

          const tl = runChapterTransition({
            fromEl,
            toEl,
            fromModule: modules[effect.from],
            toModule: modules[effect.to],
            dir: effect.dir,
            step: effect.step,
            D,
            transition: effect.transition ?? "sheet-lift",
            onComplete: () => {
              setMovingPair(null);
              inputRef.current?.disarm();
              if (fromKeyboard) {
                const heading = toEl.querySelector<HTMLElement>("[tabindex='-1']");
                heading?.focus({ preventScroll: true });
              }
              const targetMeta = metas[effect.to];
              if (targetMeta) {
                window.history.replaceState(null, "", `#${targetMeta.id}`);
              }
              announce(effect.to, effect.step);
              dispatchIntent({ type: "settled" });
            },
          });

          activeTimelineRef.current = tl;
          onSceneChange?.(metas[effect.to].id, effect.step, 1.3 * D);
        }
      }),
    [announce, contextSafe, metas, modules, onSceneChange, reduced, syncBodyAttributes],
  );

  // Sync mode when OS reduced motion or compact viewport changes
  useEffect(() => {
    if (reduced && engineRef.current.mode !== "document") {
      dispatchIntent({ type: "setMode", mode: "document" });
    }
  }, [reduced, dispatchIntent]);

  useEffect(() => {
    const handleResize = () => {
      if (isCompactViewport() && engineRef.current.mode !== "document") {
        dispatchIntent({ type: "setMode", mode: "document" });
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [dispatchIntent]);

  // Initial mount setup, keyboard/wheel/touch input, and StageContext registration
  useEffect(() => {
    syncBodyAttributes(engineRef.current.index, engineRef.current.mode);
    announce(engineRef.current.index, engineRef.current.step);
    onSceneChange?.(metas[engineRef.current.index]?.id ?? "", engineRef.current.step, 0.01);
    if (engineRef.current.mode === "document" && engineRef.current.index > 0) {
      sectionRefs.current[engineRef.current.index]?.scrollIntoView({ behavior: "auto" });
    }

    const controller = createInputIntent({
      target: window,
      getStage: () => ({
        mode: engineRef.current.mode,
        phase: engineRef.current.phase,
        menuOpen: menuOpenRef.current,
        activeScroller: scrollerRefs.current[engineRef.current.index],
      }),
      onIntent: (intent) => {
        const isKb =
          ("source" in intent && intent.source === "key") ||
          intent.type === "first" ||
          intent.type === "last";
        dispatchIntent(intent, isKb);
      },
    });
    inputRef.current = controller;

    const handleHashChange = () => {
      const idx = findChapterIndexByHash(metas, window.location.hash);
      if (idx >= 0) {
        dispatchIntent({ type: "goTo", index: idx, step: 0, source: "hash" });
      }
    };
    window.addEventListener("hashchange", handleHashChange);

    registerStage({
      chapters: metas,
      turnAfterId,
      goTo: (idx, step, source = "ui") => dispatchIntent({ type: "goTo", index: idx, step, source }),
      goToId: (idOrAnchor, step, source = "ui") => {
        const idx = findChapterIndexByHash(metas, idOrAnchor);
        if (idx < 0) return false;
        dispatchIntent({ type: "goTo", index: idx, step, source });
        return true;
      },
      next: (source = "ui") => dispatchIntent({ type: "next", source }),
      prev: (source = "ui") => dispatchIntent({ type: "prev", source }),
      setMode: (mode) => dispatchIntent({ type: "setMode", mode }),
    });

    return () => {
      activeTimelineRef.current?.kill();
      controller.dispose();
      window.removeEventListener("hashchange", handleHashChange);
      document.documentElement.classList.remove("xp-chapters", "xp-doc-mode");
      delete document.body.dataset.surface;
      registerStage(null);
    };
  }, [announce, dispatchIntent, metas, onSceneChange, registerStage, syncBodyAttributes, turnAfterId]);

  // Keep StageContext snapshot mirrored
  useEffect(() => {
    setSnapshot({
      index: engine.index,
      step: engine.step,
      dir: engine.dir as Dir,
      phase: engine.phase,
      mode: engine.mode,
    });
  }, [engine.index, engine.step, engine.dir, engine.phase, engine.mode, setSnapshot]);

  // Document mode scroll-spy via IntersectionObserver
  useEffect(() => {
    if (engine.mode !== "document") return undefined;
    const sections = sectionRefs.current.filter((el): el is HTMLElement => Boolean(el));
    if (sections.length === 0) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = Number((entry.target as HTMLElement).dataset.chapterIndex);
            if (!Number.isNaN(idx) && idx !== engineRef.current.index) {
              setEngine((prev) => ({ ...prev, index: idx, step: 0 }));
              syncBodyAttributes(idx, "document");
              const targetMeta = metas[idx];
              if (targetMeta) {
                onSceneChange?.(targetMeta.id, 0, 0.8 * durationScale());
              }
            }
          }
        }
      },
      { rootMargin: "-35% 0px -35% 0px", threshold: 0 },
    );

    for (const sec of sections) observer.observe(sec);
    return () => observer.disconnect();
  }, [engine.mode, metas, onSceneChange, syncBodyAttributes]);

  return (
    <div ref={stageRef} className={styles.stage}>
      <p className="sr-only" aria-live="polite">
        {liveText}
      </p>
      {modules.map((mod, idx) => {
        const isDoc = engine.mode === "document";
        const isActive = idx === engine.index;
        const isMoving = movingPair != null && (movingPair[0] === idx || movingPair[1] === idx);
        const visible = isDoc || isActive || isMoving;
        const Component = mod.Component;

        return (
          <section
            key={mod.id}
            ref={(el) => {
              sectionRefs.current[idx] = el;
            }}
            id={mod.id}
            data-chapter={mod.id}
            data-chapter-index={idx}
            data-surface={mod.surface}
            aria-roledescription="chapter"
            aria-label={`Chapter ${idx + 1}, ${mod.label}`}
            aria-hidden={!visible ? "true" : undefined}
            inert={!visible ? true : undefined}
            className={[
              styles.chapter,
              isActive ? styles.isActive : "",
              isMoving ? styles.isMoving : "",
            ]
              .filter(Boolean)
              .join(" ")}
          >
            {mod.anchors?.map((anchorId) =>
              anchorId !== mod.id ? <span key={anchorId} id={anchorId} className="sr-only" aria-hidden="true" /> : null,
            )}
            <div
              ref={(el) => {
                scrollerRefs.current[idx] = el;
              }}
              className={styles.scroller}
            >
              <Component active={isActive || isDoc} step={isActive ? engine.step : 0} />
            </div>
          </section>
        );
      })}
    </div>
  );
}
