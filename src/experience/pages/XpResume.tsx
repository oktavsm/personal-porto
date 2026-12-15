import { useEffect, useMemo, useState } from "react";
import { certifications } from "../../data/certifications";
import { media } from "../../data/media";
import { publicApi, type PublicCertification } from "../../lib/publicApi";
import { ActionButton } from "../ui/ActionButton";
import { KineticHeading } from "../ui/KineticHeading";
import { SpotlightCard } from "../ui/SpotlightCard";
import styles from "./pages.module.css";

export default function XpResume() {
  const [apiCerts, setApiCerts] = useState<PublicCertification[] | null>(null);
  const [resumeUrl, setResumeUrl] = useState(media.cv);

  useEffect(() => {
    let active = true;
    publicApi
      .certifications()
      .then((res) => {
        if (active && res.data.length > 0) setApiCerts(res.data);
      })
      .catch(() => undefined);

    publicApi
      .resume()
      .then((res) => {
        const url = res.data?.mediaAsset?.publicUrl;
        if (active && url) setResumeUrl(url);
      })
      .catch(() => undefined);

    return () => {
      active = false;
    };
  }, []);

  const visibleCerts = useMemo(
    () =>
      apiCerts?.map((c) => ({ ...c, featured: c.isFeatured })) ?? certifications,
    [apiCerts],
  );

  return (
    <section className={styles.page}>
      <p className={styles.eyebrow}>
        <span className={styles.rule} />
        <span>Resume</span>
      </p>
      <KineticHeading as="h1" text="A compact view of my professional profile" className={styles.title} />
      <p className={styles.lede}>
        This page is the compact version of my journey, for recruiters, mentors, and collaborators who need the practical view.
      </p>

      <div className={styles.split} style={{ marginTop: "32px" }}>
        <SpotlightCard>
          <h2 className={styles.h3} style={{ marginBottom: "14px" }}>
            Quick Profile
          </h2>
          <dl style={{ margin: 0, display: "grid", gap: "12px" }}>
            <div style={{ borderTop: "1px solid var(--line)", paddingTop: "10px" }}>
              <dt className={styles.readingLabel}>Degree</dt>
              <dd style={{ margin: "4px 0 0" }}>Informatics Engineering · Universitas Brawijaya</dd>
            </div>
            <div style={{ borderTop: "1px solid var(--line)", paddingTop: "10px" }}>
              <dt className={styles.readingLabel}>Focus</dt>
              <dd style={{ margin: "4px 0 0" }}>Software Engineering, Android, AI, Automation, Network Systems</dd>
            </div>
            <div style={{ borderTop: "1px solid var(--line)", paddingTop: "10px" }}>
              <dt className={styles.readingLabel}>Program</dt>
              <dd style={{ margin: "4px 0 0" }}>TELADAN Scholar · Tanoto Foundation</dd>
            </div>
          </dl>
          <div className={styles.actions}>
            <ActionButton variant="primary" href={resumeUrl} download="Oktavianus-Samuel-Minarto-CV.pdf" cursor="Save">
              Download CV
            </ActionButton>
            <ActionButton variant="secondary" href="https://www.linkedin.com/in/oktaavsm/" cursor="Open">
              LinkedIn
            </ActionButton>
          </div>
        </SpotlightCard>

        <div style={{ borderRadius: "var(--radius-card)", overflow: "hidden", border: "1px solid var(--line)", minHeight: "520px", background: "var(--c-ink-900)" }}>
          <iframe src={resumeUrl} title="Oktavianus Samuel Minarto CV" style={{ width: "100%", height: "520px", border: 0, display: "block" }} />
        </div>
      </div>

      <div style={{ marginTop: "56px" }}>
        <p className={styles.eyebrow}>
          <span className={styles.rule} />
          <span>Certifications</span>
        </p>
        <h2 className={styles.h2}>Credentials that support my learning path</h2>
        <div className={styles.grid2}>
          {visibleCerts.map((cert) => (
            <SpotlightCard key={"id" in cert ? cert.id : cert.title}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: "8px", marginBottom: "8px" }}>
                <span className={styles.readingLabel}>{cert.issuer}</span>
                {cert.featured ? <span style={{ fontSize: "11px", color: "var(--signal)", fontWeight: 700, textTransform: "uppercase" }}>Featured</span> : null}
              </div>
              <h3 className={styles.h3} style={{ fontSize: "1.2rem" }}>
                {cert.title}
              </h3>
              <p className={styles.body} style={{ fontSize: "14px", marginTop: "6px" }}>
                Issued {cert.issuedAt}
                {cert.expiresAt ? ` · Valid until ${cert.expiresAt}` : ""}
              </p>
              <div className={styles.pillRow} style={{ marginTop: "12px" }}>
                {cert.skills.map((skill) => (
                  <span key={skill} className={styles.pill}>
                    {skill}
                  </span>
                ))}
              </div>
              {cert.credentialUrl ? (
                <div style={{ marginTop: "var(--space-3)" }}>
                  <a href={cert.credentialUrl} target="_blank" rel="noreferrer" className={styles.inlineAction}>
                    View Credential
                  </a>
                </div>
              ) : null}
            </SpotlightCard>
          ))}
        </div>
      </div>
    </section>
  );
}
