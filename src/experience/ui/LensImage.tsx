import { useEffect, useRef, useState } from "react";
import { gsap } from "../motion/gsap";
import { durationScale, motionAllowed } from "../motion/reducedMotion";
import { EASE } from "../motion/tokens";
import styles from "./LensImage.module.css";

type LensImageProps = {
  src: string;
  alt: string;
  caption?: string;
  ratio?: string;
  className?: string;
  loading?: "lazy" | "eager";
};

export function LensImage({
  src,
  alt,
  caption,
  ratio = "4 / 5",
  className,
  loading = "lazy",
}: LensImageProps) {
  const figureRef = useRef<HTMLElement>(null);
  const [colorLoaded, setColorLoaded] = useState(false);
  const [fullColor, setFullColor] = useState(false);

  useEffect(() => {
    const el = figureRef.current;
    if (!el) return undefined;

    const toR = (radius: string, dur: number, ease: string) => {
      if (!motionAllowed()) {
        el.style.setProperty("--r", radius);
        return;
      }
      gsap.to(el, { "--r": radius, duration: dur * durationScale(), ease, overwrite: "auto" });
    };

    const onEnter = (e: PointerEvent) => {
      setColorLoaded(true);
      if (e.pointerType === "touch") return;
      const radius = `${Math.max(el.clientWidth, el.clientHeight) * 0.34}px`;
      toR(radius, 0.65, EASE.in);
    };

    const onMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      el.style.setProperty("--x", `${e.clientX - rect.left}px`);
      el.style.setProperty("--y", `${e.clientY - rect.top}px`);
    };

    const onLeave = () => {
      toR("0px", 0.35, EASE.out);
    };

    el.addEventListener("pointerenter", onEnter);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);

    return () => {
      el.removeEventListener("pointerenter", onEnter);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <figure
      ref={figureRef}
      className={[styles.lens, fullColor ? styles.full : "", className].filter(Boolean).join(" ")}
      style={{ aspectRatio: ratio }}
      data-cursor="Look"
      onClick={() => {
        setColorLoaded(true);
        setFullColor((prev) => !prev);
      }}
    >
      <img className={styles.base} src={src} alt={alt} loading={loading} />
      {colorLoaded ? <img className={styles.color} src={src} alt="" aria-hidden="true" /> : null}
      {caption ? <figcaption className={styles.caption}>{caption}</figcaption> : null}
    </figure>
  );
}
