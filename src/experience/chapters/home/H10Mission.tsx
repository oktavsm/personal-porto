import { FormattedText } from "../../../components/FormattedText";
import type { HomeContent } from "../../../lib/homeContent";
import { useStage } from "../../engine/StageContext";
import type { ChapterModule, ChapterRenderProps } from "../../engine/types";
import { KineticHeading } from "../../ui/KineticHeading";
import { SpotlightCard } from "../../ui/SpotlightCard";
import { TiltCard } from "../../ui/TiltCard";
import styles from "./chapters.module.css";

function H10Mission({ content, active, step }: { content: HomeContent } & ChapterRenderProps) {
  const { mode } = useStage();
  const isDoc = mode === "document";
  const { mission } = content;

  return (
    <div className={styles.wrap} style={{ display: "grid", gap: isDoc ? "36px" : 0 }}>
      <p className={styles.eyebrow} data-in>
        <span className={styles.rule} />
        <span>{mission.statement.subtitle}</span>
      </p>

      {step === 0 || isDoc ? (
        <div>
          {mission.preface.published ? (
            <SpotlightCard style={{ marginBottom: "22px" }}>
              <strong style={{ display: "block", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--text-muted)", marginBottom: "6px" }}>
                {mission.preface.subtitle}
              </strong>
              <h3 className={styles.h3} style={{ marginBottom: "8px", textAlign: mission.preface.titleAlign }}>
                {mission.preface.title}
              </h3>
              {mission.preface.bodyParagraphs.map((p, idx) => (
                <p key={idx} className={styles.body} style={{ margin: idx > 0 ? "10px 0 0" : 0, textAlign: mission.preface.bodyAlign }}>
                  <FormattedText text={p} />
                </p>
              ))}
            </SpotlightCard>
          ) : null}

          <KineticHeading
            as="h2"
            text={mission.statement.title}
            active={active}
            className={styles.title}
            style={{ fontSize: "clamp(1.85rem, 4.1vw, 3.5rem)", textAlign: mission.statement.titleAlign }}
            tabIndex={-1}
          />
          {mission.statement.bodyParagraphs.map((p, idx) => (
            <p key={idx} className={styles.lede} style={{ textAlign: mission.statement.bodyAlign }}>
              <FormattedText text={p} />
            </p>
          ))}
        </div>
      ) : null}

      {step === 1 || isDoc ? (
        <div>
          <div className={styles.grid2}>
            {mission.alignment.published ? (
              <SpotlightCard id={mission.alignment.anchor}>
                <span className={styles.code} style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--text-muted)" }}>
                  {mission.alignment.subtitle}
                </span>
                <h3 className={styles.h3} style={{ margin: "6px 0 10px", textAlign: mission.alignment.titleAlign }}>
                  {mission.alignment.title}
                </h3>
                {mission.alignment.bodyParagraphs.map((p, i) => (
                  <p key={i} className={styles.body} style={{ margin: i > 0 ? "10px 0 0" : 0, textAlign: mission.alignment.bodyAlign }}>
                    <FormattedText text={p} />
                  </p>
                ))}
              </SpotlightCard>
            ) : null}

            {mission.application.published ? (
              <SpotlightCard id={mission.application.anchor}>
                <span className={styles.code} style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--text-muted)" }}>
                  {mission.application.subtitle}
                </span>
                <h3 className={styles.h3} style={{ margin: "6px 0 10px", textAlign: mission.application.titleAlign }}>
                  {mission.application.title}
                </h3>
                {mission.application.bodyParagraphs.map((p, i) => (
                  <p key={i} className={styles.body} style={{ margin: i > 0 ? "10px 0 0" : 0, textAlign: mission.application.bodyAlign }}>
                    <FormattedText text={p} />
                  </p>
                ))}
              </SpotlightCard>
            ) : null}
          </div>

          {mission.fit.published ? (
            <div style={{ marginTop: "24px" }} id={mission.fit.anchor}>
              <h3 className={styles.h3} style={{ marginBottom: "8px", textAlign: mission.fit.titleAlign }}>
                {mission.fit.title}
              </h3>
              {mission.fit.bodyParagraphs.map((p, i) => (
                <p key={i} className={styles.body} style={{ margin: "0 0 12px", textAlign: mission.fit.bodyAlign }}>
                  <FormattedText text={p} />
                </p>
              ))}
              <div className={styles.grid3}>
                {mission.fit.cards.map((card) => (
                  <TiltCard key={card.title} maxTilt={6}>
                    <strong style={{ display: "block", fontFamily: "var(--f-display)", marginBottom: "6px" }}>
                      {card.title}
                    </strong>
                    <span style={{ fontSize: "var(--t-small)", color: "var(--text-muted)" }}>
                      <FormattedText text={card.text} />
                    </span>
                  </TiltCard>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export function createH10Mission(content: HomeContent): ChapterModule {
  return {
    id: "mission",
    label: "The mission",
    act: "Building",
    surface: "ink",
    steps: 2,
    transition: "iris-reveal",
    anchors: [
      content.mission.anchor,
      content.mission.preface.anchor,
      content.mission.alignment.anchor,
      content.mission.fit.anchor,
      content.mission.application.anchor,
    ],
    scene: () => ({ preset: "mission" }),
    Component: (props) => <H10Mission content={content} {...props} />,
  };
}
