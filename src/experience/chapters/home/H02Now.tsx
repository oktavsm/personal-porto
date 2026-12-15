import { FormattedText } from "../../../components/FormattedText";
import type { HomeContent } from "../../../lib/homeContent";
import { XP_COPY } from "../../copy";
import { useStage } from "../../engine/StageContext";
import type { ChapterModule, ChapterRenderProps } from "../../engine/types";
import { ActionButton } from "../../ui/ActionButton";
import { KineticHeading } from "../../ui/KineticHeading";
import { LensImage } from "../../ui/LensImage";
import styles from "./chapters.module.css";

function H02Now({ content, active, step }: { content: HomeContent } & ChapterRenderProps) {
  const { goToId, mode } = useStage();
  const isDoc = mode === "document";
  const { whoNow, hero } = content;
  const firstBatch = whoNow.bodyParagraphs.slice(0, 2);
  const restBatch = whoNow.bodyParagraphs.slice(2);

  return (
    <div className={styles.wrap}>
      <div className={styles.split}>
        <div style={{ maxWidth: "420px" }} data-in>
          <LensImage
            src={whoNow.image}
            alt={hero.profileName}
            caption={XP_COPY.photoCaptionNow}
            ratio="4 / 5"
          />
        </div>

        <div>
          <p className={styles.eyebrow} data-in>
            <span className={styles.rule} />
            <span>{whoNow.subtitle}</span>
          </p>
          <KineticHeading
            as="h2"
            text={whoNow.title}
            active={active}
            className={styles.title}
            style={{ textAlign: whoNow.titleAlign }}
            tabIndex={-1}
          />

          {step === 0 || restBatch.length === 0 || isDoc ? (
            <>
              {firstBatch.map((p, idx) => (
                <p key={idx} className={styles.lede} style={{ textAlign: whoNow.bodyAlign }} data-in>
                  <FormattedText text={p} />
                </p>
              ))}
              <dl className={styles.facts} data-in>
                {whoNow.highlights.map((item) => (
                  <div key={item.title} className={styles.fact}>
                    <dt>{item.title}</dt>
                    <dd>
                      <FormattedText text={item.text} />
                    </dd>
                  </div>
                ))}
              </dl>
            </>
          ) : null}

          {step === 1 || isDoc ? (
            <>
              {restBatch.map((p, idx) => (
                <p
                  key={idx}
                  className={idx === restBatch.length - 1 ? styles.lede : styles.body}
                  style={{
                    textAlign: whoNow.bodyAlign,
                    color: idx === restBatch.length - 1 ? "var(--text)" : "var(--text-muted)",
                  }}
                >
                  <FormattedText text={p} />
                </p>
              ))}
              <div className={styles.actions}>
                <ActionButton variant="primary" cursor="Values" onClick={() => goToId("values")}>
                  {whoNow.primaryCtaLabel}
                </ActionButton>
                <ActionButton variant="secondary" cursor="Open" to={whoNow.secondaryCtaHref}>
                  {whoNow.secondaryCtaLabel}
                </ActionButton>
                <ActionButton variant="secondary" cursor="Open" to={whoNow.tertiaryCtaHref}>
                  {whoNow.tertiaryCtaLabel}
                </ActionButton>
              </div>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function createH02Now(content: HomeContent): ChapterModule {
  return {
    id: "now",
    label: "Where I stand",
    act: "Now",
    surface: "ink",
    steps: content.whoNow.bodyParagraphs.length > 2 ? 2 : 1,
    transition: "split-curtain",
    anchors: [content.whoNow.anchor],
    scene: () => ({ preset: "standby" }),
    Component: (props) => <H02Now content={content} {...props} />,
  };
}
