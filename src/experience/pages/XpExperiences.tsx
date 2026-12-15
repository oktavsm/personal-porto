import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { experiences as staticExperiences, type Experience } from "../../data/experiences";
import { mapPublicExperience } from "../../lib/homeContent";
import { publicApi, type PublicExperience } from "../../lib/publicApi";
import { attachFollowPreview } from "../motion/followPreview";
import { captureFlipSource } from "../shell/RouteTransition";
import previewStyles from "../ui/FollowPreview.module.css";
import { KineticHeading } from "../ui/KineticHeading";
import { LensImage } from "../ui/LensImage";
import styles from "./pages.module.css";

export default function XpExperiences() {
  const [apiExperiences, setApiExperiences] = useState<PublicExperience[] | null>(null);
  const staticBySlug = useMemo(() => new Map(staticExperiences.map((e) => [e.slug, e])), []);
  const listRef = useRef<HTMLUListElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    publicApi
      .experiences()
      .then((res) => {
        if (active && res.data.length > 0) setApiExperiences(res.data);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const visible: Experience[] = useMemo(
    () =>
      apiExperiences?.map((e) => mapPublicExperience(e, staticBySlug.get(e.slug))) ?? staticExperiences,
    [apiExperiences, staticBySlug],
  );

  useEffect(() => {
    const list = listRef.current;
    const preview = previewRef.current;
    if (!list || !preview) return undefined;
    return attachFollowPreview(list, preview);
  }, [visible.length]);

  return (
    <section className={styles.page}>
      <p className={styles.eyebrow}>
        <span className={styles.rule} />
        <span>Experiences</span>
      </p>
      <KineticHeading as="h1" text="Experiences that shaped how I build and serve" className={styles.title} />
      <p className={styles.lede}>
        I treat experiences as evidence of how values show up in real situations: service, leadership, teaching, technical growth, and community contribution.
      </p>

      <ul ref={listRef} className={styles.list}>
        {visible.map((exp, idx) => {
          const isFeatured = idx < 3 && exp.image;
          return (
            <li key={exp.slug} className={styles.row} id={exp.slug}>
              <Link
                to={`/experiences/${exp.slug}`}
                className={[styles.rowLink, isFeatured ? styles.rowFlagship : ""].filter(Boolean).join(" ")}
                data-preview={!isFeatured ? exp.image ?? "" : undefined}
                data-cursor="Open"
                onClick={(e) => {
                  const mediaEl = e.currentTarget.querySelector<HTMLElement>("[data-flip-cover]");
                  captureFlipSource(`exp-${exp.slug}`, mediaEl);
                }}
              >
                <span className={styles.rowNum}>{String(idx + 1).padStart(2, "0")}</span>
                {isFeatured ? (
                  <>
                    <div>
                      <span className={styles.rowTitle} style={{ display: "block" }}>
                        {exp.title}
                      </span>
                      <span className={styles.rowSummary} style={{ display: "block", marginTop: "6px" }}>
                        {exp.organization} · {exp.period}. {exp.summary}
                      </span>
                      <span className={styles.rowMeta} style={{ display: "inline-block", marginTop: "10px", textAlign: "left" }} data-scramble data-scramble-text={exp.category}>
                        {exp.category}
                      </span>
                    </div>
                    <div data-flip-cover>{exp.image ? <LensImage src={exp.image} alt={exp.title} ratio="16 / 10" /> : null}</div>
                  </>
                ) : (
                  <>
                    <span className={styles.rowTitle}>{exp.title}</span>
                    <span className={styles.rowSummary}>
                      {exp.organization} · {exp.period}
                    </span>
                    <span className={styles.rowMeta} data-scramble data-scramble-text={exp.category}>
                      {exp.category}
                    </span>
                  </>
                )}
              </Link>
            </li>
          );
        })}
      </ul>

      <div ref={previewRef} className={previewStyles.preview} aria-hidden="true" />
    </section>
  );
}
