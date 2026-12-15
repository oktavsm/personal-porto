import { useEffect, useRef } from "react";
import { FormattedText } from "../../../components/FormattedText";
import type { HomeContent } from "../../../lib/homeContent";
import { XP_COPY } from "../../copy";
import { useStage } from "../../engine/StageContext";
import type { ChapterModule, ChapterRenderProps } from "../../engine/types";
import { gsap } from "../../motion/gsap";
import { durationScale } from "../../motion/reducedMotion";
import { EASE } from "../../motion/tokens";
import { KineticHeading } from "../../ui/KineticHeading";
import styles from "./chapters.module.css";

function H03Pieces({ content, active, step }: { content: HomeContent } & ChapterRenderProps) {
  const { next, mode } = useStage();
  const isDoc = mode === "document";
  const { earlyStory } = content;
  const stackRef = useRef<HTMLDivElement>(null);
  const slotRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const pieceRefs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const stack = stackRef.current;
    if (!stack || !active || isDoc) return;
    const D = durationScale();
    const base = stack.getBoundingClientRect();

    earlyStory.cards.forEach((_, k) => {
      const piece = pieceRefs.current[k];
      if (!piece) return;
      piece.style.zIndex = String(10 + (k === step ? 50 : earlyStory.cards.length - Math.abs(k - step)));

      if (k < step) {
        const slot = slotRefs.current[k];
        if (slot && base.width > 0) {
          const sr = slot.getBoundingClientRect();
          const w = piece.offsetWidth || base.width;
          const h = piece.offsetHeight || base.height;
          const sc = sr.width / w;
          gsap.to(piece, {
            x: sr.left - base.left - (w * (1 - sc)) / 2,
            y: sr.top - base.top - (h * (1 - sc)) / 2,
            scale: sc,
            rotate: 0,
            duration: 0.85 * D,
            ease: EASE.chapter,
            overwrite: "auto",
          });
        }
      } else if (k === step) {
        gsap.to(piece, {
          x: 0,
          y: 0,
          scale: 1,
          rotate: 0,
          opacity: 1,
          duration: 0.85 * D,
          ease: EASE.in,
          overwrite: "auto",
        });
      } else {
        const off = k - step;
        gsap.to(piece, {
          x: off * 14,
          y: -off * 9,
          scale: 1 - off * 0.04,
          rotate: off * 3.5,
          opacity: 1,
          duration: 0.75 * D,
          ease: EASE.in,
          overwrite: "auto",
        });
      }
    });
  }, [active, step, earlyStory.cards, isDoc]);

  return (
    <div className={styles.wrap}>
      <div className={styles.split}>
        <div>
          <p className={styles.eyebrow} data-in>
            <span className={styles.rule} />
            <span>{earlyStory.subtitle}</span>
          </p>
          <KineticHeading
            as="h2"
            text={earlyStory.title}
            active={active}
            className={styles.title}
            style={{ textAlign: earlyStory.titleAlign }}
            tabIndex={-1}
          />
          {earlyStory.bodyParagraphs.map((p, idx) => (
            <p key={idx} className={styles.lede} style={{ textAlign: earlyStory.bodyAlign }} data-in>
              <FormattedText text={p} />
            </p>
          ))}

          {!isDoc ? (
            <div className={styles.tray} data-in>
              {earlyStory.cards.map((c, idx) => (
                <span
                  key={c.title}
                  ref={(el) => {
                    slotRefs.current[idx] = el;
                  }}
                  className={styles.slot}
                />
              ))}
              <span className={styles.trayLabel}>
                {XP_COPY.pieceCounter(Math.min(step + 1, earlyStory.cards.length), earlyStory.cards.length)}
              </span>
            </div>
          ) : null}
        </div>

        {isDoc ? (
          <div className={styles.grid2}>
            {earlyStory.cards.map((card) => (
              <div key={card.title} style={{ borderRadius: "var(--radius-media)", overflow: "hidden", border: "1px solid var(--line)" }}>
                <img src={card.image} alt={card.title} style={{ width: "100%", height: "180px", objectFit: "cover", display: "block" }} loading="lazy" />
                <div style={{ padding: "14px" }}>
                  <strong style={{ display: "block", marginBottom: "4px" }}>{card.title}</strong>
                  <span style={{ fontSize: "var(--t-small)", color: "var(--text-muted)" }}><FormattedText text={card.text} /></span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div ref={stackRef} className={styles.stack}>
            {earlyStory.cards.map((card, k) => (
              <article
                key={card.title}
                ref={(el) => {
                  pieceRefs.current[k] = el;
                }}
                className={styles.piece}
                data-cursor={k === step ? "Next" : undefined}
                onClick={() => {
                  if (k === step) next("ui");
                }}
              >
                <img src={card.image} alt={card.title} loading="lazy" />
                <div className={styles.pieceCap}>
                  <strong>{card.title}</strong>
                  <span>
                    <FormattedText text={card.text} />
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function createH03Pieces(content: HomeContent): ChapterModule {
  return {
    id: "pieces",
    label: "Collected pieces",
    act: "Origin",
    surface: "graphite",
    steps: Math.max(1, content.earlyStory.cards.length),
    transition: "slide-deck",
    anchors: [content.earlyStory.anchor],
    scene: () => ({ preset: "scattered" }),
    Component: (props) => <H03Pieces content={content} {...props} />,
  };
}
