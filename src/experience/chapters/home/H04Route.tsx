import { FormattedText } from "../../../components/FormattedText";
import type { HomeContent } from "../../../lib/homeContent";
import { XP_COPY } from "../../copy";
import { useStage } from "../../engine/StageContext";
import type { ChapterModule, ChapterRenderProps } from "../../engine/types";
import { KineticHeading } from "../../ui/KineticHeading";
import { LensImage } from "../../ui/LensImage";
import { SpotlightCard } from "../../ui/SpotlightCard";
import styles from "./chapters.module.css";

function H04Route({ content, active, step }: { content: HomeContent } & ChapterRenderProps) {
  const { mode } = useStage();
  const isDoc = mode === "document";
  const { chosenPath, ssnRoute } = content;

  return (
    <div className={styles.wrap} style={{ display: "grid", gap: isDoc ? "48px" : 0 }}>
      {step === 0 || isDoc ? (
        <div className={styles.split}>
          <div>
            <p className={styles.eyebrow} data-in>
              <span className={styles.rule} />
              <span>{chosenPath.subtitle}</span>
            </p>
            <KineticHeading
              as="h2"
              text={chosenPath.title}
              active={active}
              className={styles.title}
              style={{ textAlign: chosenPath.titleAlign }}
              tabIndex={-1}
            />
            {chosenPath.leadParagraphs.map((p, idx) => (
              <p key={idx} className={styles.lede} style={{ textAlign: chosenPath.bodyAlign }} data-in>
                <FormattedText text={p} />
              </p>
            ))}
            {chosenPath.highlightLine ? (
              <p className={styles.voiceLg} style={{ marginTop: "22px", color: "var(--text)" }} data-in>
                <FormattedText text={chosenPath.highlightLine} />
              </p>
            ) : null}
          </div>

          <div className={styles.grid2} data-in>
            {chosenPath.images.map((img) => (
              <LensImage key={img.title} src={img.image} alt={img.title} caption={img.title} ratio="3 / 4" />
            ))}
          </div>
        </div>
      ) : null}

      {step === 1 || isDoc ? (
        <div>
          <p className={styles.eyebrow}>
            <span className={styles.rule} />
            <span>{ssnRoute.subtitle}</span>
          </p>
          <KineticHeading
            as="h2"
            text={ssnRoute.title}
            active={active}
            className={styles.title}
            style={{ textAlign: ssnRoute.titleAlign }}
            tabIndex={-1}
          />
          {ssnRoute.bodyParagraphs.map((p, idx) => (
            <p key={idx} className={styles.lede} style={{ textAlign: ssnRoute.bodyAlign }}>
              <FormattedText text={p} />
            </p>
          ))}

          <div className={styles.stations}>
            {ssnRoute.cards.map((card, idx) => {
              const isLast = idx === ssnRoute.cards.length - 1;
              return (
                <div key={card.title} className={[styles.stationCard, isLast ? styles.stationBreak : ""].filter(Boolean).join(" ")}>
                  <LensImage src={card.image} alt={card.title} ratio="16 / 10" />
                  <span className={styles.code} style={{ color: isLast ? "var(--signal)" : "var(--text-muted)" }}>
                    {XP_COPY.stagePrefix(idx + 1)}
                  </span>
                  <h3 className={styles.h3}>{card.title}</h3>
                  <p className={styles.body} style={{ margin: 0 }}>
                    <FormattedText text={card.text} />
                  </p>
                </div>
              );
            })}
          </div>

          {ssnRoute.notePublished && ssnRoute.noteParagraphs.length > 0 ? (
            <SpotlightCard style={{ marginTop: "20px" }}>
              <strong style={{ fontFamily: "var(--f-voice)", fontStyle: "italic", fontSize: "1.35rem", display: "block", marginBottom: "8px" }}>
                {ssnRoute.noteTitle}
              </strong>
              {ssnRoute.noteParagraphs.map((p, i) => (
                <p key={i} className={styles.body} style={{ margin: i > 0 ? "10px 0 0" : 0 }}>
                  <FormattedText text={p} />
                </p>
              ))}
            </SpotlightCard>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export function createH04Route(content: HomeContent): ChapterModule {
  return {
    id: "route",
    label: "One route",
    act: "Origin",
    surface: "ink",
    steps: content.ssnRoute.published ? 2 : 1,
    transition: "depth-zoom",
    anchors: [content.chosenPath.anchor, content.ssnRoute.anchor, "ssn-route-note"],
    scene: (s) => ({ preset: s === 0 ? "route" : "standby-top" }),
    Component: (props) => <H04Route content={content} {...props} />,
  };
}
