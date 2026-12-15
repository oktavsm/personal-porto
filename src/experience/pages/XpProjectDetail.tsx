import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FormattedText } from "../../components/FormattedText";
import { projects as staticProjects, type Project } from "../../data/projects";
import { projectReels } from "../../data/reels";
import { mapPublicProject } from "../../lib/homeContent";
import { publicApi, type PublicProject } from "../../lib/publicApi";
import { useReducedMotion } from "../motion/reducedMotion";
import { consumeFlipTarget } from "../shell/RouteTransition";
import { ActionButton } from "../ui/ActionButton";
import { KineticHeading } from "../ui/KineticHeading";
import { LensImage } from "../ui/LensImage";
import { SpotlightCard } from "../ui/SpotlightCard";
import styles from "./pages.module.css";

export default function XpProjectDetail() {
  const { slug } = useParams();
  const staticProject = staticProjects.find((item) => item.slug === slug);
  const [apiProject, setApiProject] = useState<PublicProject | null>(null);
  const [apiMissing, setApiMissing] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const heroMediaRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  const project: Project | undefined = useMemo(
    () => (apiProject ? mapPublicProject(apiProject, staticProject) : staticProject),
    [apiProject, staticProject],
  );

  useEffect(() => {
    if (!slug) return;
    let active = true;
    publicApi
      .project(slug)
      .then((res) => {
        if (!active) return;
        if (res.data && !Array.isArray(res.data) && res.data.slug) {
          setApiProject(res.data);
        } else {
          setApiMissing(true);
        }
      })
      .catch(() => {
        if (active) setApiMissing(true);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    if (!slug) return;
    consumeFlipTarget(`project-${slug}`, heroMediaRef.current);
  }, [slug, project?.slug]);

  useEffect(() => {
    if (lightboxIdx == null || !project) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      else if (e.key === "ArrowRight") setLightboxIdx((i) => (i == null ? 0 : (i + 1) % project.images.length));
      else if (e.key === "ArrowLeft") setLightboxIdx((i) => (i == null ? 0 : (i - 1 + project.images.length) % project.images.length));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIdx, project]);

  if (!project && !apiMissing) {
    return (
      <section className={styles.page}>
        <SpotlightCard>Loading project...</SpotlightCard>
      </section>
    );
  }

  if (!project) {
    return (
      <section className={styles.page}>
        <h1 className={styles.title}>Project not found.</h1>
        <div className={styles.actions}>
          <ActionButton variant="primary" to="/projects">
            Back to Projects
          </ActionButton>
        </div>
      </section>
    );
  }

  const currentIdx = staticProjects.findIndex((p) => p.slug === project.slug);
  const nextProject = currentIdx >= 0 ? staticProjects[(currentIdx + 1) % staticProjects.length] : null;

  return (
    <section className={styles.page}>
      <Link className={styles.backLink} to="/projects" data-cursor="Back">
        ← Back to Projects
      </Link>

      <div className={styles.split}>
        <div>
          <p className={styles.eyebrow}>
            <span className={styles.rule} />
            <span>
              {project.category} · {project.status}
            </span>
          </p>
          <KineticHeading as="h1" text={project.title} className={styles.title} />
          <p className={styles.lede}>
            <FormattedText text={project.summary} />
          </p>
          <div className={styles.actions}>
            {project.links.demo ? (
              <ActionButton variant="primary" href={project.links.demo} cursor="Open">
                Live Demo
              </ActionButton>
            ) : null}
            {project.links.github ? (
              <ActionButton variant="secondary" href={project.links.github} cursor="Open">
                Source Code
              </ActionButton>
            ) : null}
            {project.links.download ? (
              <ActionButton variant="secondary" href={project.links.download} cursor="Save">
                Download
              </ActionButton>
            ) : null}
          </div>
        </div>

        <div ref={heroMediaRef}>
          {projectReels[project.slug] && !reduced ? (
            <video
              src={projectReels[project.slug]}
              poster={project.images[0]}
              muted
              loop
              playsInline
              autoPlay
              style={{
                width: "100%",
                aspectRatio: "16 / 10",
                objectFit: "cover",
                borderRadius: "10px",
                display: "block",
                border: "1px solid var(--line)",
                background: "var(--c-ink-900)",
              }}
            />
          ) : project.images[0] ? (
            <LensImage src={project.images[0]} alt={`${project.title} preview`} ratio="16 / 10" loading="eager" />
          ) : (
            <SpotlightCard>{project.category}</SpotlightCard>
          )}
        </div>
      </div>

      <div style={{ marginTop: "48px" }}>
        <div className={styles.readingRow}>
          <span className={styles.readingLabel}>Problem</span>
          <p className={styles.body} style={{ margin: 0 }}>
            <FormattedText text={project.problem} />
          </p>
        </div>
        <div className={styles.readingRow}>
          <span className={styles.readingLabel}>Solution</span>
          <p className={styles.body} style={{ margin: 0 }}>
            <FormattedText text={project.solution} />
          </p>
        </div>
        <div className={styles.readingRow}>
          <span className={styles.readingLabel}>My Role</span>
          <ul style={{ margin: 0, paddingLeft: "18px", color: "var(--text-muted)", display: "grid", gap: "6px" }}>
            {project.role.map((r) => (
              <li key={r}>
                <FormattedText text={r} />
              </li>
            ))}
          </ul>
        </div>
        <div className={styles.readingRow}>
          <span className={styles.readingLabel}>Tech Stack</span>
          <div className={styles.pillRow}>
            {project.techStack.map((tech) => (
              <span key={tech} className={styles.pill}>
                {tech}
              </span>
            ))}
          </div>
        </div>
        <div className={styles.readingRow}>
          <span className={styles.readingLabel}>What I Learned</span>
          <ul style={{ margin: 0, paddingLeft: "18px", color: "var(--text-muted)", display: "grid", gap: "6px" }}>
            {project.learnings.map((l) => (
              <li key={l}>
                <FormattedText text={l} />
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div style={{ marginTop: "44px" }}>
        <h2 className={styles.h2} style={{ marginBottom: "20px" }}>
          Project Gallery
        </h2>
        {project.images.length > 0 ? (
          <div className={styles.grid2}>
            {project.images.map((image, idx) => (
              <div
                key={image}
                onClick={() => setLightboxIdx(idx)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setLightboxIdx(idx);
                  }
                }}
                style={{ cursor: "pointer" }}
              >
                <LensImage src={image} alt={`${project.title} screenshot ${idx + 1}`} ratio="16 / 10" />
              </div>
            ))}
          </div>
        ) : (
          <SpotlightCard>No gallery yet.</SpotlightCard>
        )}
      </div>

      {nextProject && nextProject.slug !== project.slug ? (
        <div style={{ marginTop: "56px", borderTop: "1px solid var(--line)", paddingTop: "24px", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "16px", alignItems: "center" }}>
          <div>
            <span className={styles.readingLabel}>Next project</span>
            <h3 className={styles.h3} style={{ marginTop: "4px" }}>
              {nextProject.title}
            </h3>
          </div>
          <ActionButton variant="primary" to={`/projects/${nextProject.slug}`} cursor="Open">
            Open {nextProject.title}
          </ActionButton>
        </div>
      ) : null}

      {lightboxIdx != null && project.images[lightboxIdx] ? (
        <div
          className={styles.lightbox}
          role="dialog"
          aria-modal="true"
          aria-label="Project screenshot lightbox"
          onClick={() => setLightboxIdx(null)}
        >
          <img
            src={project.images[lightboxIdx]}
            alt={`${project.title} enlarged screenshot ${lightboxIdx + 1}`}
            onClick={(e) => e.stopPropagation()}
          />
          <div style={{ display: "flex", gap: "12px", marginTop: "14px" }} onClick={(e) => e.stopPropagation()}>
            <ActionButton
              variant="secondary"
              onClick={() => setLightboxIdx((i) => (i == null ? 0 : (i - 1 + project.images.length) % project.images.length))}
            >
              Prev
            </ActionButton>
            <ActionButton variant="primary" onClick={() => setLightboxIdx(null)}>
              Close
            </ActionButton>
            <ActionButton
              variant="secondary"
              onClick={() => setLightboxIdx((i) => (i == null ? 0 : (i + 1) % project.images.length))}
            >
              Next
            </ActionButton>
          </div>
        </div>
      ) : null}
    </section>
  );
}
