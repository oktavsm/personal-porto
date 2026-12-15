import { finePointer } from "./finePointer";
import { gsap } from "./gsap";
import { pointerStore } from "./pointer";
import { durationScale, motionAllowed } from "./reducedMotion";
import { scrambleText } from "./scramble";
import { EASE } from "./tokens";

const clamp = (min: number, max: number, v: number) => Math.min(max, Math.max(min, v));

export function attachFollowPreview(listRoot: HTMLElement, previewEl: HTMLElement): () => void {
  if (!finePointer() || !motionAllowed()) {
    return () => undefined;
  }

  let active = false;
  let px = window.innerWidth / 2;
  let py = window.innerHeight / 2;
  let tx = px;
  let ty = py;
  let vx = 0;
  let rafId: number | null = null;

  const setMedia = (row: HTMLElement) => {
    const videoSrc = row.dataset.previewVideo;
    const imgSrc = row.dataset.preview;
    if (videoSrc) {
      const video = document.createElement("video");
      video.src = videoSrc;
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.autoplay = true;
      if (imgSrc) video.poster = imgSrc;
      previewEl.replaceChildren(video);
      void video.play().catch(() => undefined);
      return;
    }

    if (imgSrc) {
      const img = new Image();
      img.src = imgSrc;
      img.alt = "";
      previewEl.replaceChildren(img);
    }
  };

  const tick = () => {
    rafId = null;
    if (!active || !previewEl.isConnected) return;

    const nextX = px + (tx - px) * 0.14;
    vx = nextX - px;
    px = nextX;
    py += (ty - py) * 0.14;

    previewEl.style.left = `${px}px`;
    previewEl.style.top = `${py}px`;
    gsap.set(previewEl, { rotation: clamp(-12, 12, vx * 0.6) });

    if (Math.abs(tx - px) > 0.3 || Math.abs(ty - py) > 0.3 || Math.abs(vx) > 0.05) {
      rafId = window.requestAnimationFrame(tick);
    }
  };

  const unsubPointer = pointerStore.subscribe((snap) => {
    tx = snap.x + 28;
    ty = snap.y - 90;
    if (active && rafId == null) {
      rafId = window.requestAnimationFrame(tick);
    }
  });

  const rows = Array.from(listRoot.querySelectorAll<HTMLElement>("[data-preview], [data-preview-video]"));
  const cleanups: Array<() => void> = [];

  for (const row of rows) {
    const onEnter = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      setMedia(row);
      active = true;
      const snap = pointerStore.getSnapshot();
      px = snap.x + 28;
      py = snap.y - 90;
      tx = px;
      ty = py;
      previewEl.style.left = `${px}px`;
      previewEl.style.top = `${py}px`;
      gsap.to(previewEl, {
        opacity: 1,
        scale: 1,
        duration: 0.45 * durationScale(),
        ease: EASE.in,
        overwrite: "auto",
      });

      const cat = row.querySelector<HTMLElement>("[data-scramble]");
      if (cat?.textContent) {
        scrambleText(cat, cat.dataset.scrambleText || cat.textContent, 0.45);
      }

      if (rafId == null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onLeave = () => {
      active = false;
      gsap.to(previewEl, {
        opacity: 0,
        scale: 0.6,
        duration: 0.3 * durationScale(),
        ease: EASE.out,
        overwrite: "auto",
      });
    };

    row.addEventListener("pointerenter", onEnter);
    row.addEventListener("pointerleave", onLeave);
    cleanups.push(() => {
      row.removeEventListener("pointerenter", onEnter);
      row.removeEventListener("pointerleave", onLeave);
    });
  }

  return () => {
    active = false;
    unsubPointer();
    if (rafId != null) window.cancelAnimationFrame(rafId);
    for (const fn of cleanups) fn();
    gsap.killTweensOf(previewEl);
  };
}
