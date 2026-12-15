import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { projects as staticProjects, type Project } from "../../data/projects";
import { projectReels } from "../../data/reels";
import { mapPublicProject } from "../../lib/homeContent";
import { publicApi, type PublicProject } from "../../lib/publicApi";
import { attachFollowPreview } from "../motion/followPreview";
import { Flip, gsap } from "../motion/gsap";
import { durationScale, motionAllowed } from "../motion/reducedMotion";
import { EASE } from "../motion/tokens";
import { captureFlipSource } from "../shell/RouteTransition";
import previewStyles from "../ui/FollowPreview.module.css";
import { KineticHeading } from "../ui/KineticHeading";
import { LensImage } from "../ui/LensImage";
import styles from "./pages.module.css";

const CATEGORIES = ["All", "Android", "Web", "Automation", "AI", "Utility"] as const;

export default function XpProjects() {
  const [apiProjects, setApiProjects] = useState<PublicProject[] | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const staticBySlug = useMemo(() => new Map(staticProjects.map((p) => [p.slug, p])), []);
  const listRef = useRef<HTMLUListElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    publicApi
      .projects()
      .then((res) => {
        if (active && res.data.length > 0) setApiProjects(res.data);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const visibleProjects: Project[] = useMemo(
    () =>
      apiProjects?.map((p) => mapPublicProject(p, staticBySlug.get(p.slug))) ?? staticProjects,
    [apiProjects, staticBySlug],
  );

  const filtered = useMemo(
    () => (activeCategory === "All" ? visibleProjects : visibleProjects.filter((p) => p.category === activeCategory)),
    [activeCategory, visibleProjects],
  );

  useEffect(() => {
    const list = listRef.current;
    const preview = previewRef.current;
    if (!list || !preview) return undefined;
    return attachFollowPreview(list, preview);
  }, [filtered.length]);

  const handleFilter = (category: string) => {
    if (category === activeCategory) return;
    const list = listRef.current;
    const state = list && motionAllowed() ? Flip.getState(list.querySelectorAll("li")) : null;
    setActiveCategory(category);
    if (state) {
      window.requestAnimationFrame(() => {
        Flip.from(state, {
          duration: 0.55 * durationScale(),
          ease: EASE.in,
          stagger: 0.03,
          onEnter: (els) => gsap.fromTo(els, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.4 * durationScale() }),
        });
      });
    }
  };

  return (
    <section className={styles.page}>
      <p className={styles.eyebrow}>
        <span className={styles.rule} />
        <span>Projects</span>
      </p>
      <KineticHeading as="h1" text="Things I built when I noticed friction" className={styles.title} />
      <p className={styles.lede}>
        Each project started from a small friction: scattered information, repetitive work, unclear flow, or a need that could be made easier through software.
      </p>

      <div className={styles.filterRow} role="tablist" aria-label="Filter projects by category">
        {CATEGORIES.map((category) => {
          const isActive = category === activeCategory;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={[styles.filterBtn, isActive ? styles.filterBtnActive : ""].filter(Boolean).join(" ")}
              onClick={() => handleFilter(category)}
            >
              {category}
              {isActive ? <span className={styles.filterLine} aria-hidden="true" /> : null}
            </button>
          );
        })}
      </div>

      <ul ref={listRef} className={styles.list}>
        {filtered.map((project, idx) => {
          const isFlagship = project.priority === "Flagship" && project.images[0];
          return (
            <li key={project.slug} className={styles.row} data-flip-id={`project-${project.slug}`}>
              <Link
                to={`/projects/${project.slug}`}
                className={[styles.rowLink, isFlagship ? styles.rowFlagship : ""].filter(Boolean).join(" ")}
                data-preview={!isFlagship ? project.images[0] ?? "" : undefined}
                data-preview-video={!isFlagship ? projectReels[project.slug] ?? "" : undefined}
                data-cursor="Open"
                onClick={(e) => {
                  const mediaEl = e.currentTarget.querySelector<HTMLElement>("[data-flip-cover]");
                  captureFlipSource(`project-${project.slug}`, mediaEl);
                }}
              >
                <span className={styles.rowNum}>{String(idx + 1).padStart(2, "0")}</span>
                {isFlagship ? (
                  <>
                    <div>
                      <span className={styles.rowTitle} style={{ display: "block" }}>
                        {project.title}
                      </span>
                      <span className={styles.rowSummary} style={{ display: "block", marginTop: "6px" }}>
                        {project.summary}
                      </span>
                      <span className={styles.rowMeta} style={{ display: "inline-block", marginTop: "10px", textAlign: "left" }} data-scramble data-scramble-text={`${project.category} · ${project.status}`}>
                        {project.category} · {project.status}
                      </span>
                    </div>
                    <div data-flip-cover>
                      <LensImage src={project.images[0]} alt={`${project.title} preview`} ratio="16 / 10" />
                    </div>
                  </>
                ) : (
                  <>
                    <span className={styles.rowTitle}>{project.title}</span>
                    <span className={styles.rowSummary}>{project.summary}</span>
                    <span className={styles.rowMeta} data-scramble data-scramble-text={project.category}>
                      {project.category}
                    </span>
                  </>
                )}
              </Link>
            </li>
          );
        })}
      </ul>

      {filtered.length === 0 ? (
        <p className={styles.body} style={{ marginTop: "32px" }}>
          No projects match the {activeCategory} filter yet.
        </p>
      ) : null}

      <div ref={previewRef} className={previewStyles.preview} aria-hidden="true" />
    </section>
  );
}
