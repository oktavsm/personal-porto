import { gsap } from "../../motion/gsap";
import { DUR, EASE } from "../../motion/tokens";
import type { ChapterModule, Dir, TransitionKind } from "../types";
import { animateOutgoingContent, enterDefault } from "./enterDefault";

const clamp = (min: number, max: number, v: number) => Math.min(max, Math.max(min, v));

function slantedClip(p: number, dir: Dir, lead: number): string {
  if (dir > 0) {
    const a = 100 - p * 100;
    const b = 100 - clamp(0, 1, p * (1 + lead)) * 100;
    return `polygon(0% ${a}%, 100% ${b}%, 100% 100%, 0% 100%)`;
  }
  const a = (1 - p) * 100;
  const b = clamp(0, 100, (1 - p) * 100 * (1 + lead));
  return `polygon(0% ${a}%, 100% ${b}%, 100% 100%, 0% 100%)`;
}

export type RunChapterTransitionArgs = {
  fromEl: HTMLElement;
  toEl: HTMLElement;
  fromModule?: ChapterModule;
  toModule?: ChapterModule;
  dir: Dir;
  step: number;
  D: number;
  transition?: TransitionKind;
  onComplete: () => void;
};

export function runChapterTransition({
  fromEl,
  toEl,
  fromModule,
  toModule,
  dir,
  step,
  D,
  transition = "sheet-lift",
  onComplete,
}: RunChapterTransitionArgs): gsap.core.Timeline {
  const dur = DUR.chapter * D;
  const tl = gsap.timeline({
    onComplete: () => {
      gsap.set(fromEl, {
        clearProps: "clipPath,scale,y,x,xPercent,rotate,filter,opacity,zIndex,--sheet",
      });
      gsap.set(toEl, {
        clearProps: "clipPath,scale,y,x,xPercent,rotate,filter,opacity,zIndex,--sheet",
      });
      onComplete();
    },
  });

  fromModule?.leave?.({ tl, dir, root: fromEl, D, at: 0 });

  // Ink-to-ink sheet layer dissolve so 3D server re-emerges smoothly
  if (toEl.dataset.surface === "ink") {
    gsap.set(toEl, { "--sheet": 0.9 });
    tl.to(toEl, { "--sheet": 0, duration: 0.65 * D, ease: "power2.out" }, 0.85 * D);
  }

  animateOutgoingContent(fromEl, dir, tl, D);

  if (transition === "split-curtain") {
    gsap.set(toEl, { zIndex: 3, clipPath: "inset(50% 0% 50% 0%)" });
    gsap.set(fromEl, { zIndex: 2 });
    const prog = { p: 0 };
    tl.to(
      prog,
      {
        p: 1,
        duration: dur,
        ease: EASE.chapter,
        onUpdate: () => {
          const inset = (1 - prog.p) * 50;
          toEl.style.clipPath = `inset(${inset}% 0% ${inset}% 0%)`;
        },
      },
      0,
    );
    tl.to(fromEl, { scale: 0.96, filter: "brightness(0.55)", duration: dur, ease: EASE.chapter }, 0);
  } else if (transition === "iris-reveal") {
    gsap.set(toEl, { zIndex: 3, clipPath: "circle(0% at 50% 55%)" });
    gsap.set(fromEl, { zIndex: 2 });
    const prog = { p: 0 };
    tl.to(
      prog,
      {
        p: 1,
        duration: dur,
        ease: EASE.chapter,
        onUpdate: () => {
          toEl.style.clipPath = `circle(${prog.p * 150}% at 50% 55%)`;
        },
      },
      0,
    );
    tl.to(fromEl, { scale: 0.95, filter: "brightness(0.5)", duration: dur, ease: EASE.chapter }, 0);
  } else if (transition === "depth-zoom") {
    gsap.set(toEl, { zIndex: 3, scale: dir > 0 ? 1.06 : 0.92, opacity: 0 });
    gsap.set(fromEl, { zIndex: 2 });
    tl.to(fromEl, { scale: dir > 0 ? 0.9 : 1.08, opacity: 0, duration: dur * 0.8, ease: EASE.chapter }, 0);
    tl.to(toEl, { scale: 1, opacity: 1, duration: dur, ease: EASE.in }, 0.12 * D);
  } else if (transition === "slide-deck") {
    gsap.set(toEl, { zIndex: 3, xPercent: 100 * dir, rotate: 1.4 * dir });
    gsap.set(fromEl, { zIndex: 2 });
    tl.to(fromEl, { xPercent: -24 * dir, scale: 0.94, filter: "brightness(0.6)", duration: dur, ease: EASE.chapter }, 0);
    tl.to(toEl, { xPercent: 0, rotate: 0, duration: dur, ease: EASE.chapter }, 0);
  } else {
    // Default "sheet-lift": slanted polygon lift forward, downward uncover backward
    if (dir > 0) {
      const lift = { p: 0 };
      gsap.set(toEl, { zIndex: 3, clipPath: slantedClip(0, 1, 0.18) });
      gsap.set(fromEl, { zIndex: 2 });
      tl.to(
        lift,
        {
          p: 1,
          duration: dur,
          ease: EASE.chapter,
          onUpdate: () => {
            toEl.style.clipPath = slantedClip(lift.p, 1, 0.18 * (1 - lift.p));
          },
        },
        0,
      );
      tl.to(fromEl, { scale: 0.94, y: -50, filter: "brightness(0.55)", duration: dur, ease: EASE.chapter }, 0);
    } else {
      gsap.set(fromEl, { zIndex: 3 });
      gsap.set(toEl, { zIndex: 2, scale: 0.94, y: -50, filter: "brightness(0.55)" });
      const shrink = { p: 1 };
      tl.to(
        shrink,
        {
          p: 0,
          duration: dur,
          ease: EASE.chapter,
          onUpdate: () => {
            fromEl.style.clipPath = slantedClip(shrink.p, -1, 0.18);
          },
        },
        0,
      );
      tl.to(toEl, { scale: 1, y: 0, filter: "brightness(1)", duration: dur, ease: EASE.chapter }, 0);
    }
  }

  const enterAt = 0.45 * D;
  if (toModule?.enter) {
    toModule.enter({ tl, dir, root: toEl, D, at: enterAt });
  } else {
    enterDefault(toEl, dir, tl, enterAt, D);
  }

  if (toModule?.step) {
    const sub = gsap.timeline();
    toModule.step({ tl: sub, dir, root: toEl, D, at: 0, step });
    tl.add(sub, 0.38 * D);
  }

  return tl;
}

export function runBump(scroller: HTMLElement | null, dir: Dir, D: number) {
  if (!scroller) return;
  gsap.fromTo(scroller, { y: 0 }, { y: -16 * dir, duration: 0.16 * D, yoyo: true, repeat: 1, ease: "power2.out" });
}
