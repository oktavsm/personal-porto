import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { projectReels } from "../../../data/reels";
import type { HomeContent } from "../../../lib/homeContent";
import { useStage } from "../../engine/StageContext";
import type { ChapterModule, ChapterRenderProps } from "../../engine/types";
import { attachFollowPreview } from "../../motion/followPreview";
import { ActionButton } from "../../ui/ActionButton";
import previewStyles from "../../ui/FollowPreview.module.css";
import { KineticHeading } from "../../ui/KineticHeading";
import styles from "./chapters.module.css";

function H11Proof({ content, active, step }: { content: HomeContent } & ChapterRenderProps) {
  const { mode } = useStage();
  const isDoc = mode === "document";
  const { featuredProjects, featuredExperiences } = content;
  const listRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const list = listRef.current;
    const preview = previewRef.current;
    if (!list || !preview || !active) return undefined;
    return attachFollowPreview(list, preview);
  }, [active, step, isDoc]);

  const showProjects = (step === 0 || isDoc) && featuredProjects.published;
  const showExperiences = (step === 1 || isDoc || !featuredProjects.published) && featuredExperiences.published;

  return (
    <div ref={listRef} className={styles.wrap} style={{ display: "grid", gap: isDoc ? "48px" : 0 }}>
      {showProjects ? (
        <div>
          <p className={styles.eyebrow} data-in>
            <span className={styles.rule} />
            <span>{featuredProjects.subtitle}</span>
          </p>
          <KineticHeading
            as="h2"
            text={featuredProjects.title}
            active={active}
            className={styles.title}
            style={{ textAlign: featuredProjects.titleAlign }}
            tabIndex={-1}
          />
          <p className={styles.lede} style={{ textAlign: featuredProjects.bodyAlign }} data-in>
            {featuredProjects.body}
          </p>

          <ul className={styles.workList} data-in>
            {featuredProjects.items.map((project, idx) => (
              <li key={project.slug} className={styles.workRow}>
                <Link
                  to={`/projects/${project.slug}`}
                  data-preview={project.images[0] ?? ""}
                  data-preview-video={projectReels[project.slug] ?? ""}
                  data-cursor="Open"
                >
                  <span className={styles.workNum}>{String(idx + 1).padStart(2, "0")}</span>
                  <span className={styles.workTitle}>{project.title}</span>
                  <span className={styles.workSummary}>{project.summary}</span>
                  <span className={styles.workCat} data-scramble data-scramble-text={project.category}>
                    {project.category}
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          <div className={styles.actions}>
            <ActionButton variant="primary" cursor="Open" to={featuredProjects.ctaHref}>
              {featuredProjects.ctaLabel}
            </ActionButton>
          </div>
        </div>
      ) : null}

      {showExperiences ? (
        <div>
          <p className={styles.eyebrow} data-in>
            <span className={styles.rule} />
            <span>{featuredExperiences.subtitle}</span>
          </p>
          <KineticHeading
            as="h2"
            text={featuredExperiences.title}
            active={active}
            className={styles.title}
            style={{ textAlign: featuredExperiences.titleAlign }}
            tabIndex={-1}
          />
          <p className={styles.lede} style={{ textAlign: featuredExperiences.bodyAlign }} data-in>
            {featuredExperiences.body}
          </p>

          <ul className={styles.workList} data-in>
            {featuredExperiences.items.map((exp, idx) => (
              <li key={exp.slug} className={styles.workRow}>
                <Link to={`/experiences/${exp.slug}`} data-preview={exp.image ?? ""} data-cursor="Open">
                  <span className={styles.workNum}>{String(idx + 1).padStart(2, "0")}</span>
                  <span className={styles.workTitle}>{exp.title}</span>
                  <span className={styles.workSummary}>
                    {exp.organization} · {exp.period}
                  </span>
                  <span className={styles.workCat} data-scramble data-scramble-text={exp.category}>
                    {exp.category}
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          <div className={styles.actions}>
            <ActionButton variant="primary" cursor="Open" to={featuredExperiences.ctaHref}>
              {featuredExperiences.ctaLabel}
            </ActionButton>
          </div>
        </div>
      ) : null}

      <div ref={previewRef} className={previewStyles.preview} aria-hidden="true" />
    </div>
  );
}

export function createH11Proof(content: HomeContent): ChapterModule {
  const count =
    (content.featuredProjects.published ? 1 : 0) +
    (content.featuredExperiences.published ? 1 : 0);

  return {
    id: "proof",
    label: "Proof of work",
    act: "Building",
    surface: "ink",
    steps: Math.max(1, count),
    transition: "sheet-lift",
    anchors: [content.featuredProjects.anchor, content.featuredExperiences.anchor],
    scene: () => ({ preset: "side-dim" }),
    Component: (props) => <H11Proof content={content} {...props} />,
  };
}
