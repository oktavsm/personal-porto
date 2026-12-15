import { useEffect, useRef } from "react";
import { FormattedText } from "../../../components/FormattedText";
import type { HomeContent } from "../../../lib/homeContent";
import { useStage } from "../../engine/StageContext";
import type { ChapterModule, ChapterRenderProps } from "../../engine/types";
import { gsap } from "../../motion/gsap";
import { durationScale, motionAllowed } from "../../motion/reducedMotion";
import { EASE } from "../../motion/tokens";
import { ActionButton } from "../../ui/ActionButton";
import { KineticHeading } from "../../ui/KineticHeading";
import { LensImage } from "../../ui/LensImage";
import { SpotlightCard } from "../../ui/SpotlightCard";
import styles from "./chapters.module.css";

function H05Turning({ content, active, step }: { content: HomeContent } & ChapterRenderProps) {
  const { setLedOn, next, goToId, mode } = useStage();
  const isDoc = mode === "document";
  const { turning } = content;

  const beforeRef = useRef<SVGPathElement>(null);
  const brokenRef = useRef<SVGPathElement>(null);
  const afterRef = useRef<SVGPathElement>(null);
  const dotRef = useRef<SVGCircleElement>(null);
  const dimRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const pBefore = beforeRef.current;
    const pBroken = brokenRef.current;
    const pAfter = afterRef.current;
    if (!pBefore || !pBroken || !pAfter) return;

    for (const p of [pBefore, pBroken, pAfter]) {
      const len = p.getTotalLength();
      p.style.strokeDasharray = String(len);
      p.style.strokeDashoffset = String(len);
      p.dataset.len = String(len);
    }
  }, []);

  useEffect(() => {
    if (!active) {
      setLedOn(true);
      return;
    }

    const pBefore = beforeRef.current;
    const pBroken = brokenRef.current;
    const pAfter = afterRef.current;
    const dot = dotRef.current;
    const dim = dimRef.current;
    if (!pBefore || !pBroken || !pAfter) return;

    const D = durationScale();
    const len = (p: SVGPathElement) => Number(p.dataset.len || 400);

    setLedOn(step !== 0);

    const tl = gsap.timeline();
    tl.to(pBefore, { strokeDashoffset: 0, duration: 1.0 * D, ease: EASE.chapter }, 0);
    if (dot) tl.to(dot, { opacity: 1, duration: 0.3 * D }, 0.35 * D);

    if (step === 0) {
      tl.to(pBroken, { strokeDashoffset: 0, duration: 0.25 * D }, 0.1 * D);
      tl.to(
        pBroken,
        { y: 55, rotate: 6, transformOrigin: "0% 50%", stroke: "#3a3d43", duration: 0.9 * D, ease: "bounce.out" },
        0.3 * D,
      );
      tl.to(pAfter, { strokeDashoffset: len(pAfter), duration: 0.35 * D }, 0);
      if (dim && motionAllowed()) {
        tl.to(dim, { opacity: 0.65, duration: 0.35, ease: "power2.in" }, 0.25)
          .to(dim, { opacity: 0, duration: 0.85, ease: "power2.out" }, 0.65);
      }
    } else {
      tl.to(
        pBroken,
        { strokeDashoffset: 0, y: 55, rotate: 6, transformOrigin: "0% 50%", stroke: "#3a3d43", duration: 0.35 * D },
        0,
      );
      tl.to(pAfter, { strokeDashoffset: 0, duration: 1.2 * D, ease: EASE.chapter }, 0.15 * D);
    }

    return () => {
      tl.kill();
    };
  }, [active, step, setLedOn]);

  const highlightLines = turning.highlightText.split("\n").filter(Boolean);
  const firstParaSentences = (turning.bodyParagraphs[0] ?? "").split(/(?<=[.!?])\s+/).filter(Boolean);
  const hurtParagraphs = turning.bodyParagraphs.slice(1, -1);
  const directionParagraph = turning.bodyParagraphs.at(-1) ?? "";
  const hasMedia = turning.mediaEnabled && turning.mediaLayout !== "none" && turning.mediaItems.length > 0;

  return (
    <div className={styles.wrap} style={{ position: "relative" }}>
      <div ref={dimRef} className={styles.dimOverlay} aria-hidden="true" />
      <svg className={styles.turnSvg} viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true">
        <path ref={beforeRef} stroke="#e3a647" d="M -20 220 L 560 220" />
        <path ref={brokenRef} stroke="#e3a647" d="M 560 220 L 1020 220" />
        <path ref={afterRef} stroke="#e3a647" d="M 560 220 C 680 220 700 120 800 90 S 960 40 1020 30" />
        <circle ref={dotRef} cx="560" cy="220" r="5" fill="#e3a647" opacity={0} />
      </svg>

      <div style={{ position: "relative", zIndex: 1, display: "grid", gap: isDoc ? "36px" : 0 }}>
        <p className={styles.eyebrow}>
          <span className={styles.rule} />
          <span>{turning.subtitle}</span>
        </p>

        {step === 0 || isDoc ? (
          <div>
            <div style={{ display: "grid", gap: "6px", marginBottom: "22px" }}>
              {firstParaSentences.map((line, i) => (
                <p
                  key={i}
                  className={styles.h3}
                  style={{
                    color: i === firstParaSentences.length - 1 ? "var(--text-muted)" : "var(--text)",
                    margin: 0,
                  }}
                >
                  {line}
                </p>
              ))}
            </div>
            {hurtParagraphs.map((p, i) => (
              <p key={i} className={i === 0 ? styles.voiceLg : styles.lede} style={{ color: i === 0 ? "var(--text)" : "var(--text-muted)" }}>
                <FormattedText text={p} />
              </p>
            ))}
          </div>
        ) : null}

        {step === 1 || isDoc ? (
          <div>
            <h2 className={styles.display} tabIndex={-1}>
              {turning.highlightEnabled && highlightLines.length > 0 ? (
                <>
                  <KineticHeading as="span" text={highlightLines[0]} active={active} />
                  {highlightLines[1] ? (
                    <span className={styles.voice} style={{ display: "block", color: "var(--signal)", marginTop: "6px" }}>
                      {highlightLines[1]}
                    </span>
                  ) : null}
                </>
              ) : (
                turning.title
              )}
            </h2>
            {directionParagraph ? (
              <p className={styles.lede}>
                <FormattedText text={directionParagraph} />
              </p>
            ) : null}
            {turning.timelineEnabled && turning.timelineItems.length > 0 ? (
              <div className={styles.grid4} style={{ marginTop: "28px" }}>
                {turning.timelineItems.map((item) => (
                  <SpotlightCard key={item.title}>
                    <strong style={{ display: "block", fontSize: "14px", marginBottom: "4px" }}>{item.title}</strong>
                    <span style={{ fontSize: "13px", color: "var(--text-muted)" }}>
                      <FormattedText text={item.text} />
                    </span>
                  </SpotlightCard>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}

        {step === 2 || isDoc ? (
          <div>
            <KineticHeading as="h2" text={turning.pivotTitle} active={active} className={styles.title} tabIndex={-1} />
            {turning.pivotBody.split(/\n{2,}/).filter(Boolean).map((p, i) => (
              <p key={i} className={i === 0 ? styles.lede : styles.body}>
                <FormattedText text={p} />
              </p>
            ))}
            {!hasMedia && turning.ctaLabel ? (
              <div className={styles.actions}>
                <ActionButton
                  variant="primary"
                  cursor="Next"
                  onClick={() => {
                    const hash = turning.ctaHref.replace(/^\/?#/, "");
                    if (!goToId(hash)) next("ui");
                  }}
                >
                  {turning.ctaLabel}
                </ActionButton>
              </div>
            ) : null}
          </div>
        ) : null}

        {(step === 3 || isDoc) && hasMedia ? (
          <div>
            <h2 className={styles.title} tabIndex={-1}>
              {turning.mediaTitle}
            </h2>
            <p className={styles.lede}>{turning.mediaDescription}</p>
            <div className={styles.grid4} data-no-swipe>
              {turning.mediaItems.map((item) => (
                <div key={item.title} style={{ display: "grid", gap: "8px" }}>
                  {item.imageUrl ? <LensImage src={item.imageUrl} alt={item.title} ratio="4 / 3" /> : null}
                  <strong style={{ fontSize: "14px" }}>{item.title}</strong>
                </div>
              ))}
            </div>
            {turning.ctaLabel ? (
              <div className={styles.actions}>
                <ActionButton
                  variant="primary"
                  cursor="Next"
                  onClick={() => {
                    const hash = turning.ctaHref.replace(/^\/?#/, "");
                    if (!goToId(hash)) next("ui");
                  }}
                >
                  {turning.ctaLabel}
                </ActionButton>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}

export function createH05Turning(content: HomeContent): ChapterModule {
  const hasMedia =
    content.turning.mediaEnabled &&
    content.turning.mediaLayout !== "none" &&
    content.turning.mediaItems.length > 0;

  return {
    id: "turning",
    label: "The route changed",
    act: "Turning point",
    surface: "ink",
    steps: hasMedia ? 4 : 3,
    transition: "iris-reveal",
    anchors: [content.turning.anchor],
    scene: (s) => ({ preset: "turning", overrides: { led: s === 0 ? 0 : 1 } }),
    Component: (props) => <H05Turning content={content} {...props} />,
  };
}
