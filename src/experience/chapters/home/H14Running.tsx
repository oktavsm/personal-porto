import { useState } from "react";
import { Link } from "react-router-dom";
import { FormattedText } from "../../../components/FormattedText";
import { media } from "../../../data/media";
import { perspectives, projectInterests } from "../../../data/perspectives";
import type { HomeContent } from "../../../lib/homeContent";
import { useStage } from "../../engine/StageContext";
import type { ChapterModule, ChapterRenderProps } from "../../engine/types";
import { ActionButton } from "../../ui/ActionButton";
import { KineticHeading } from "../../ui/KineticHeading";
import { SpotlightCard } from "../../ui/SpotlightCard";
import styles from "./chapters.module.css";

function H14Running({ content, active, step }: { content: HomeContent } & ChapterRenderProps) {
  const { mode } = useStage();
  const isDoc = mode === "document";
  const { explorer, closing, allProjects } = content;
  const [perspectiveId, setPerspectiveId] = useState(perspectives[0].id);
  const [interestId, setInterestId] = useState(projectInterests[0].id);

  const activePerspective = perspectives.find((p) => p.id === perspectiveId) ?? perspectives[0];
  const activeInterest = projectInterests.find((i) => i.id === interestId) ?? projectInterests[0];

  // Match dynamically from API-backed projects first, falling back cleanly
  const matchedProjects = activeInterest.projectSlugs
    .map((slug) => allProjects.find((p) => p.slug === slug))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
    .slice(0, 3);

  const hasExplorer = explorer.published || explorer.matchmakerPublished;

  return (
    <div className={styles.wrap} style={{ display: "grid", gap: isDoc ? "48px" : 0 }}>
      {(step === 0 || isDoc) && hasExplorer ? (
        <div>
          <p className={styles.eyebrow} data-in>
            <span className={styles.rule} />
            <span>{explorer.subtitle}</span>
          </p>
          <KineticHeading
            as="h2"
            text={explorer.title ?? "Now choose where to go deeper."}
            active={active}
            className={styles.title}
            tabIndex={-1}
          />

          <div className={styles.grid2} style={{ alignItems: "start" }}>
            {explorer.published ? (
              <SpotlightCard id={explorer.anchor}>
                <strong style={{ display: "block", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--text-muted)", marginBottom: "10px" }}>
                  Visitor perspective
                </strong>
                <div className={styles.chipRow} role="radiogroup" aria-label="Visitor perspective">
                  {perspectives.map((p) => {
                    const selected = p.id === activePerspective.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        className={[styles.chip, selected ? styles.chipActive : ""].filter(Boolean).join(" ")}
                        onClick={() => setPerspectiveId(p.id)}
                      >
                        {p.label}
                      </button>
                    );
                  })}
                </div>
                <p className={styles.body} style={{ marginTop: "14px" }}>
                  {activePerspective.recommendation}
                </p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-2)", marginTop: "var(--space-3)" }}>
                  {activePerspective.links.map((link) => (
                    <Link key={link.href} to={link.href} className={styles.explorerLink}>
                      {link.label}
                    </Link>
                  ))}
                </div>
              </SpotlightCard>
            ) : null}

            {explorer.matchmakerPublished ? (
              <SpotlightCard id={explorer.matchmakerAnchor}>
                <strong style={{ display: "block", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--text-muted)", marginBottom: "6px" }}>
                  {explorer.matchmakerSubtitle}
                </strong>
                <h3 className={styles.h3}>{explorer.matchmakerTitle}</h3>
                <div className={styles.chipRow} role="tablist" aria-label="Project interests">
                  {projectInterests.map((interest) => {
                    const selected = interest.id === activeInterest.id;
                    return (
                      <button
                        key={interest.id}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        className={[styles.chip, selected ? styles.chipActive : ""].filter(Boolean).join(" ")}
                        onClick={() => setInterestId(interest.id)}
                      >
                        {interest.label}
                      </button>
                    );
                  })}
                </div>
                <div style={{ display: "grid", gap: "var(--space-2)", marginTop: "var(--space-3)" }}>
                  {matchedProjects.map((proj) => (
                    <Link key={proj.slug} to={`/projects/${proj.slug}`} className={styles.projectMatchCard}>
                      <strong style={{ display: "block", fontSize: "var(--t-small)" }}>{proj.title}</strong>
                      <span style={{ fontSize: "var(--t-label)", color: "var(--text-muted)" }}>{proj.summary}</span>
                    </Link>
                  ))}
                </div>
              </SpotlightCard>
            ) : null}
          </div>
        </div>
      ) : null}

      {step === 1 || isDoc || !hasExplorer ? (
        <div>
          <p className={styles.eyebrow}>
            <span className={styles.rule} />
            <span>{closing.subtitle}</span>
          </p>
          <KineticHeading
            as="h2"
            text={closing.title}
            active={active}
            className={styles.display}
            style={{ textAlign: closing.titleAlign }}
            tabIndex={-1}
          />
          {closing.leadParagraphs.map((p, idx) => (
            <p key={idx} className={styles.lede} style={{ textAlign: closing.bodyAlign }}>
              <FormattedText text={p} />
            </p>
          ))}
          {closing.closingLine ? (
            <p className={styles.voiceLg} style={{ marginTop: "18px", color: "var(--text)" }}>
              <FormattedText text={closing.closingLine} />
            </p>
          ) : null}

          <div className={styles.actions}>
            <ActionButton
              variant="primary"
              cursor="Open"
              to={closing.primaryCtaHref.startsWith("/") ? closing.primaryCtaHref : undefined}
              href={!closing.primaryCtaHref.startsWith("/") ? closing.primaryCtaHref : undefined}
            >
              {closing.primaryCtaLabel}
            </ActionButton>
            <ActionButton
              variant="secondary"
              cursor="Save"
              to={closing.secondaryCtaHref.startsWith("/") ? closing.secondaryCtaHref : undefined}
              href={!closing.secondaryCtaHref.startsWith("/") ? closing.secondaryCtaHref : undefined}
              download={closing.secondaryCtaHref === media.cv ? "Oktavianus-Samuel-Minarto-CV.pdf" : undefined}
            >
              {closing.secondaryCtaLabel}
            </ActionButton>
            <ActionButton
              variant="secondary"
              cursor="Write"
              to={closing.tertiaryCtaHref.startsWith("/") ? closing.tertiaryCtaHref : undefined}
              href={!closing.tertiaryCtaHref.startsWith("/") ? closing.tertiaryCtaHref : undefined}
            >
              {closing.tertiaryCtaLabel}
            </ActionButton>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function createH14Running(content: HomeContent): ChapterModule {
  const hasExplorer = content.explorer.published || content.explorer.matchmakerPublished;

  return {
    id: "running",
    label: "Still running",
    act: "Your turn",
    surface: "ink",
    steps: hasExplorer ? 2 : 1,
    transition: "split-curtain",
    anchors: [content.explorer.anchor, content.explorer.matchmakerAnchor, content.closing.anchor],
    scene: () => ({ preset: "closing" }),
    Component: (props) => <H14Running content={content} {...props} />,
  };
}
