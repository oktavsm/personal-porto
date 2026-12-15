import { useEffect, useRef } from "react";
import { FormattedText } from "../../../components/FormattedText";
import type { HomeContent } from "../../../lib/homeContent";
import { useStage } from "../../engine/StageContext";
import type { ChapterModule, ChapterRenderProps } from "../../engine/types";
import { gsap } from "../../motion/gsap";
import { durationScale } from "../../motion/reducedMotion";
import { ActionButton } from "../../ui/ActionButton";
import { KineticHeading } from "../../ui/KineticHeading";
import { SpotlightCard } from "../../ui/SpotlightCard";
import styles from "./chapters.module.css";

function H01Hero({ content, active, step }: { content: HomeContent } & ChapterRenderProps) {
  const { next, goToId, setMenuOpen, mode } = useStage();
  const isDoc = mode === "document";
  const rootRef = useRef<HTMLDivElement>(null);
  const { hero } = content;

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !active) return;
    const qs = Array.from(root.querySelectorAll<HTMLElement>("[data-q]"));
    const D = durationScale();

    if (step === 0 || isDoc) {
      qs.forEach((q, k) => {
        q.classList.remove(styles.struck);
        q.style.setProperty("--strike", "0");
        gsap.to(q, {
          "--strike": 1,
          duration: 0.42 * D,
          delay: (0.45 + k * 0.14) * D,
          onStart: () => q.classList.add(styles.struck),
        });
      });
    }
  }, [active, step, isDoc]);

  return (
    <div ref={rootRef} className={styles.wrap}>
      <div className={styles.heroGrid}>
        <div style={{ display: "grid", gap: isDoc ? "var(--space-6)" : 0 }}>
          <p className={styles.eyebrow} data-in>
            <span className={styles.rule} />
            <span>{hero.subtitle}</span>
          </p>

          {step === 0 || isDoc ? (
            <div>
              <h1 className={`${styles.display} ${styles.heroTitle}`} tabIndex={-1}>
                <span className="sr-only">{hero.titleRaw.replace(/\n+/g, " ")}</span>
                {hero.titleLines.map((line) => (
                  <span key={line} data-q className={styles.heroQuestion} aria-hidden="true">
                    <KineticHeading as="span" text={line} active={active} />
                  </span>
                ))}
                <span className={styles.heroAnswer} aria-hidden="true">
                  {hero.answerLine}
                </span>
              </h1>

              {hero.leadParagraphs.map((paragraph, i) => (
                <p key={i} className={styles.lede} data-in>
                  <FormattedText text={paragraph} />
                </p>
              ))}

              <div className={styles.actions} data-in>
                <ActionButton variant="primary" cursor="Begin" onClick={() => next("ui")}>
                  {hero.primaryCtaLabel}
                </ActionButton>
                <ActionButton
                  variant="secondary"
                  cursor="Open"
                  to={hero.secondaryCtaHref.startsWith("/") ? hero.secondaryCtaHref : undefined}
                  href={!hero.secondaryCtaHref.startsWith("/") ? hero.secondaryCtaHref : undefined}
                >
                  {hero.secondaryCtaLabel}
                </ActionButton>
              </div>
            </div>
          ) : null}

          {step === 1 || isDoc ? (
            <div>
              <h2 className={styles.title} tabIndex={-1}>
                {hero.profileHeadline}
              </h2>
              <p className={styles.lede}>
                <FormattedText text={hero.premise} />
              </p>
              <p className={styles.voiceLg} style={{ marginTop: "var(--space-2)", color: "var(--text)" }}>
                <FormattedText text={hero.tagline} />
              </p>

              <div className={styles.grid2}>
                {hero.highlights.map((item) => (
                  <SpotlightCard key={item.title} style={{ padding: "var(--space-4)" }}>
                    <strong style={{ display: "block", fontFamily: "var(--f-display)", marginBottom: "var(--space-1)" }}>
                      {item.title}
                    </strong>
                    <span style={{ color: "var(--text-muted)", fontSize: "var(--t-small)" }}>
                      <FormattedText text={item.text} />
                    </span>
                  </SpotlightCard>
                ))}
              </div>

              <div className={styles.profileLine}>
                <strong>{hero.profileName}</strong> · {hero.profileMeta} · {hero.profileTags}
              </div>

              <div className={styles.actions}>
                <ActionButton variant="primary" cursor="Next" onClick={() => goToId("now")}>
                  {hero.identityCtaLabel}
                </ActionButton>
                <ActionButton variant="secondary" cursor="Route" onClick={() => setMenuOpen(true)}>
                  {hero.tertiaryCtaLabel}
                </ActionButton>
              </div>
            </div>
          ) : null}
        </div>

        <div className={styles.symbolNote} data-in>
          <strong>{hero.symbolTitle}</strong>
          <span>
            <FormattedText text={hero.symbolBody} />
          </span>
        </div>
      </div>
    </div>
  );
}

export function createH01Hero(content: HomeContent): ChapterModule {
  return {
    id: "hero",
    label: "Not a title",
    act: "Now",
    surface: "ink",
    steps: 2,
    transition: "sheet-lift",
    anchors: [content.hero.anchor],
    scene: () => ({ preset: "hero" }),
    Component: (props) => <H01Hero content={content} {...props} />,
  };
}
