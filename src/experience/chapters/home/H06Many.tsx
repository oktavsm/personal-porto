import { useEffect, useState } from "react";
import { FormattedText } from "../../../components/FormattedText";
import type { HomeContent } from "../../../lib/homeContent";
import { useStage } from "../../engine/StageContext";
import type { ChapterModule, ChapterRenderProps } from "../../engine/types";
import { motionAllowed } from "../../motion/reducedMotion";
import { KineticHeading } from "../../ui/KineticHeading";
import { LensImage } from "../../ui/LensImage";
import styles from "./chapters.module.css";

function H06Many({ content, active, step }: { content: HomeContent } & ChapterRenderProps) {
  const { mode } = useStage();
  const isDoc = mode === "document";
  const { rebuilding, manyThings } = content;
  const sentences = (manyThings.bodyParagraphs[0] ?? "")
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const restParagraphs = manyThings.bodyParagraphs.slice(1);
  const [tickIdx, setTickIdx] = useState(0);

  useEffect(() => {
    if (!active || step !== 1 || sentences.length <= 1 || !motionAllowed()) return undefined;
    let k = 0;
    let delay = 520;
    let timer = 0;

    const advance = () => {
      k += 1;
      if (k >= sentences.length) {
        setTickIdx(sentences.length - 1);
        return;
      }
      setTickIdx(k);
      delay = Math.max(120, delay * 0.84);
      timer = window.setTimeout(advance, delay);
    };

    setTickIdx(0);
    timer = window.setTimeout(advance, 420);
    return () => window.clearTimeout(timer);
  }, [active, step, sentences.length]);

  return (
    <div className={styles.wrap} style={{ display: "grid", gap: isDoc ? "48px" : 0 }}>
      {(step === 0 || isDoc) && rebuilding.published ? (
        <div className={styles.split}>
          <div>
            <p className={styles.eyebrow} data-in>
              <span className={styles.rule} />
              <span>{rebuilding.subtitle}</span>
            </p>
            <KineticHeading
              as="h2"
              text={rebuilding.title}
              active={active}
              className={styles.title}
              style={{ textAlign: rebuilding.titleAlign }}
              tabIndex={-1}
            />
            {rebuilding.bodyParagraphs.map((p, idx) => (
              <p key={idx} className={styles.lede} style={{ textAlign: rebuilding.bodyAlign }} data-in>
                <FormattedText text={p} />
              </p>
            ))}
          </div>
          <LensImage src={rebuilding.image} alt="TELADAN scholarship journey" ratio="4 / 5" />
        </div>
      ) : null}

      {(step === 1 || isDoc || !rebuilding.published) && manyThings.published ? (
        <div className={styles.split}>
          <div>
            <p className={styles.eyebrow}>
              <span className={styles.rule} />
              <span>{manyThings.subtitle}</span>
            </p>
            <KineticHeading
              as="h2"
              text={manyThings.title}
              active={active}
              className={styles.title}
              style={{ textAlign: manyThings.titleAlign }}
              tabIndex={-1}
            />
            {sentences.length > 0 ? (
              <div className={styles.ticker} aria-label={manyThings.bodyParagraphs[0]}>
                <span className={styles.tickerSlot}>
                  {motionAllowed() ? sentences[Math.min(tickIdx, sentences.length - 1)] : manyThings.bodyParagraphs[0]}
                </span>
              </div>
            ) : null}
            {restParagraphs.map((p, idx) => (
              <p key={idx} className={styles.voiceLg} style={{ marginTop: "22px", color: "var(--text)" }}>
                <FormattedText text={p} />
              </p>
            ))}
          </div>

          <div className={styles.fan}>
            {manyThings.images.map((img, k) => {
              const rotations = [-5, 2, 6];
              const lefts = ["0%", "22%", "42%"];
              const tops = ["8%", "0%", "14%"];
              return (
                <div
                  key={img.title}
                  className={styles.fanItem}
                  style={{
                    left: lefts[k % 3],
                    top: tops[k % 3],
                    transform: `rotate(${rotations[k % 3]}deg)`,
                  }}
                >
                  <LensImage src={img.image} alt={img.title} caption={img.title} ratio="4 / 5" />
                </div>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function createH06Many(content: HomeContent): ChapterModule {
  return {
    id: "many",
    label: "Many things",
    act: "Becoming",
    surface: "graphite",
    steps: content.rebuilding.published && content.manyThings.published ? 2 : 1,
    transition: "split-curtain",
    anchors: [content.rebuilding.anchor, content.manyThings.anchor],
    scene: () => ({ preset: "scattered-half" }),
    Component: (props) => <H06Many content={content} {...props} />,
  };
}
