import { FormattedText } from "../../../components/FormattedText";
import type { HomeContent } from "../../../lib/homeContent";
import { useStage } from "../../engine/StageContext";
import type { ChapterModule, ChapterRenderProps } from "../../engine/types";
import { ValueGlyph } from "../../ui/glyphs";
import { KineticHeading } from "../../ui/KineticHeading";
import { SpotlightCard } from "../../ui/SpotlightCard";
import { TiltCard } from "../../ui/TiltCard";
import styles from "./chapters.module.css";

function H09Values({ content, active, step }: { content: HomeContent } & ChapterRenderProps) {
  const { mode } = useStage();
  const isDoc = mode === "document";
  const { values } = content;

  return (
    <div className={styles.wrap} style={{ display: "grid", gap: isDoc ? "36px" : 0 }}>
      <p className={styles.eyebrow} data-in>
        <span className={styles.rule} />
        <span>{step === 1 && !isDoc && values.togetherPublished ? values.togetherSubtitle : values.subtitle}</span>
      </p>

      {step === 0 || isDoc ? (
        <div>
          <KineticHeading
            as="h2"
            text={values.title}
            active={active}
            className={styles.title}
            style={{ textAlign: values.titleAlign }}
            tabIndex={-1}
          />
          {values.bodyParagraphs.map((p, idx) => (
            <p key={idx} className={styles.lede} style={{ textAlign: values.bodyAlign }} data-in>
              <FormattedText text={p} />
            </p>
          ))}

          <div className={styles.grid4} data-in>
            {values.cards.map((val, idx) => (
              <TiltCard
                key={val.title}
                flip
                ariaLabel={`${val.title}. Show what it means`}
                front={
                  <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", height: "100%" }}>
                    <span className={styles.code} style={{ fontSize: "12px", color: "var(--text-muted)" }}>
                      V{idx + 1}
                    </span>
                    <ValueGlyph index={idx} />
                    <h3 className={styles.h3}>{val.title}</h3>
                  </div>
                }
                back={
                  <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", height: "100%" }}>
                    <p>
                      <FormattedText text={val.text} />
                    </p>
                    <span style={{ fontSize: "12px", fontWeight: 700, opacity: 0.6 }}>V{idx + 1}</span>
                  </div>
                }
              />
            ))}
          </div>
        </div>
      ) : null}

      {(step === 1 || isDoc) && values.togetherPublished ? (
        <div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginBottom: "22px" }}>
            {values.cards.map((val, idx) => (
              <span
                key={val.title}
                style={{
                  padding: "6px 12px",
                  borderRadius: "var(--radius-pill)",
                  border: "1px solid var(--line)",
                  fontSize: "12px",
                  fontWeight: 600,
                }}
              >
                V{idx + 1} · {val.title}
              </span>
            ))}
          </div>

          <KineticHeading
            as="h2"
            text={values.togetherTitle}
            active={active}
            className={styles.title}
            style={{ textAlign: values.togetherAlign.titleAlign }}
            tabIndex={-1}
          />
          {values.togetherParagraphs.map((p, idx) => (
            <p
              key={idx}
              className={idx === values.togetherParagraphs.length - 1 ? styles.lede : styles.body}
              style={{
                textAlign: values.togetherAlign.bodyAlign,
                color: idx === values.togetherParagraphs.length - 1 ? "var(--text)" : "var(--text-muted)",
              }}
            >
              <FormattedText text={p} />
            </p>
          ))}
        </div>
      ) : null}

      {step === 0 && !isDoc && values.togetherPublished ? (
        <SpotlightCard style={{ marginTop: "22px" }}>
          <strong style={{ display: "block", fontSize: "13px", letterSpacing: "0.06em", textTransform: "uppercase", color: "var(--text-muted)", marginBottom: "6px" }}>
            {values.togetherTitle}
          </strong>
          <span style={{ fontSize: "14px", color: "var(--text-muted)" }}>
            Scroll down to see how these four values operate together.
          </span>
        </SpotlightCard>
      ) : null}
    </div>
  );
}

export function createH09Values(content: HomeContent): ChapterModule {
  return {
    id: "values",
    label: "Core values",
    act: "Becoming",
    surface: "ink",
    steps: content.values.togetherPublished ? 2 : 1,
    transition: "slide-deck",
    anchors: [content.values.anchor, "values-together"],
    scene: () => ({ preset: "low-dim" }),
    Component: (props) => <H09Values content={content} {...props} />,
  };
}
