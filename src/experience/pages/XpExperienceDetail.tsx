import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FormattedText } from "../../components/FormattedText";
import { experiences as staticExperiences, type Experience } from "../../data/experiences";
import { publicApi, type PublicExperience } from "../../lib/publicApi";
import { consumeFlipTarget } from "../shell/RouteTransition";
import { ActionButton } from "../ui/ActionButton";
import { KineticHeading } from "../ui/KineticHeading";
import { LensImage } from "../ui/LensImage";
import { SpotlightCard } from "../ui/SpotlightCard";
import styles from "./pages.module.css";

type DetailExperience = Experience & { images: string[] };

export default function XpExperienceDetail() {
  const { slug } = useParams();
  const staticExp = staticExperiences.find((item) => item.slug === slug);
  const [apiExp, setApiExp] = useState<PublicExperience | null>(null);
  const [apiMissing, setApiMissing] = useState(false);
  const heroMediaRef = useRef<HTMLDivElement>(null);

  const experience: DetailExperience | undefined = useMemo(() => {
    if (apiExp) {
      const images = apiExp.images.length > 0 ? apiExp.images : staticExp?.image ? [staticExp.image] : [];
      return {
        slug: apiExp.slug,
        title: apiExp.title,
        organization: apiExp.organization,
        period: apiExp.period,
        category: apiExp.category as Experience["category"],
        summary: apiExp.summary,
        responsibilities: apiExp.responsibilities,
        impact: apiExp.impact,
        reflection: apiExp.reflection,
        values: apiExp.values,
        image: images[0],
        images,
      };
    }
    if (!staticExp) return undefined;
    return { ...staticExp, images: staticExp.image ? [staticExp.image] : [] };
  }, [apiExp, staticExp]);

  useEffect(() => {
    if (!slug) return;
    let active = true;
    publicApi
      .experience(slug)
      .then((res) => {
        if (!active) return;
        if (res.data && !Array.isArray(res.data) && res.data.slug) {
          setApiExp(res.data);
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
    consumeFlipTarget(`exp-${slug}`, heroMediaRef.current);
  }, [slug, experience?.slug]);

  if (!experience && !apiMissing) {
    return (
      <section className={styles.page}>
        <SpotlightCard>Loading experience...</SpotlightCard>
      </section>
    );
  }

  if (!experience) {
    return (
      <section className={styles.page}>
        <h1 className={styles.title}>Experience not found.</h1>
        <div className={styles.actions}>
          <ActionButton variant="primary" to="/experiences">
            Back to Experiences
          </ActionButton>
        </div>
      </section>
    );
  }

  return (
    <section className={styles.page}>
      <Link className={styles.backLink} to="/experiences" data-cursor="Back">
        ← Back to Experiences
      </Link>

      <div className={styles.split}>
        <div>
          <p className={styles.eyebrow}>
            <span className={styles.rule} />
            <span>
              {experience.category} · {experience.period}
            </span>
          </p>
          <KineticHeading as="h1" text={experience.title} className={styles.title} />
          <p className={styles.body} style={{ color: "var(--text)", fontWeight: 600 }}>
            <FormattedText text={experience.organization} />
          </p>
          <p className={styles.lede}>
            <FormattedText text={experience.summary} />
          </p>
        </div>

        <div ref={heroMediaRef}>
          {experience.image ? (
            <LensImage src={experience.image} alt={`${experience.title} documentation`} ratio="16 / 10" loading="eager" />
          ) : (
            <SpotlightCard>{experience.category}</SpotlightCard>
          )}
        </div>
      </div>

      <SpotlightCard style={{ marginTop: "36px" }}>
        <span className={styles.readingLabel}>Reflection</span>
        <p style={{ fontFamily: "var(--f-voice)", fontStyle: "italic", fontSize: "clamp(1.25rem, 2.2vw, 1.75rem)", lineHeight: 1.4, margin: "10px 0 0", color: "var(--text)" }}>
          <FormattedText text={experience.reflection} />
        </p>
      </SpotlightCard>

      <div style={{ marginTop: "32px" }}>
        <div className={styles.readingRow}>
          <span className={styles.readingLabel}>What I did</span>
          <ul style={{ margin: 0, paddingLeft: "18px", color: "var(--text-muted)", display: "grid", gap: "6px" }}>
            {experience.responsibilities.map((item) => (
              <li key={item}>
                <FormattedText text={item} />
              </li>
            ))}
          </ul>
        </div>
        <div className={styles.readingRow}>
          <span className={styles.readingLabel}>Impact</span>
          <ul style={{ margin: 0, paddingLeft: "18px", color: "var(--text-muted)", display: "grid", gap: "6px" }}>
            {experience.impact.map((item) => (
              <li key={item}>
                <FormattedText text={item} />
              </li>
            ))}
          </ul>
        </div>
        <div className={styles.readingRow}>
          <span className={styles.readingLabel}>Values Practiced</span>
          <div className={styles.pillRow}>
            {experience.values.map((v) => (
              <span key={v} className={styles.pill}>
                {v}
              </span>
            ))}
          </div>
        </div>
      </div>

      {experience.images.length > 0 ? (
        <div style={{ marginTop: "40px" }}>
          <h2 className={styles.h2} style={{ marginBottom: "18px" }}>
            Experience Gallery
          </h2>
          <div className={styles.grid2}>
            {experience.images.map((image, i) => (
              <LensImage key={image} src={image} alt={`${experience.title} gallery ${i + 1}`} ratio="16 / 10" />
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}
