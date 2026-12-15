import { useEffect, useState } from "react";
import { publicApi, type PublicLiveSystem } from "../../lib/publicApi";
import { ActionButton } from "../ui/ActionButton";
import { KineticHeading } from "../ui/KineticHeading";
import { SpotlightCard } from "../ui/SpotlightCard";
import styles from "./pages.module.css";

const FALLBACK_SYSTEMS = [
  {
    title: "Titipin",
    url: "https://titipin.me",
    description: "A deployed jastip and preloved platform. Embedded when iframe settings allow it.",
    embedUrl: "https://titipin.me",
    isEmbeddable: true,
  },
  {
    title: "Oktaavsm Dev Playground",
    url: "https://oktaavsm.bccdev.id",
    description: "A living playground for APIs, AI daily content, Spotify status, and experiments.",
    embedUrl: "https://oktaavsm.bccdev.id",
    isEmbeddable: true,
  },
];

export default function XpSystems() {
  const [apiSystems, setApiSystems] = useState<PublicLiveSystem[] | null>(null);

  useEffect(() => {
    let active = true;
    publicApi
      .systems()
      .then((res) => {
        if (active && res.data.length > 0) setApiSystems(res.data);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const systems = apiSystems && apiSystems.length > 0 ? apiSystems : FALLBACK_SYSTEMS;

  return (
    <section className={styles.page}>
      <p className={styles.eyebrow}>
        <span className={styles.rule} />
        <span>Live Systems</span>
      </p>
      <KineticHeading as="h1" text="Projects you can open, inspect, or use" className={styles.title} />
      <p className={styles.lede}>
        This page collects deployed projects, experiments, and living systems that represent how I build and learn in public.
      </p>

      <div style={{ display: "grid", gap: "24px", marginTop: "32px" }}>
        {systems.map((sys) => (
          <SpotlightCard key={sys.title}>
            <div className={styles.split}>
              <div>
                <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", marginBottom: "10px", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                  <span
                    style={{
                      width: "8px",
                      height: "8px",
                      borderRadius: "50%",
                      background: sys.isEmbeddable ? "var(--signal)" : "var(--signal-off)",
                    }}
                  />
                  <span>{sys.isEmbeddable ? "Online" : "External"}</span>
                </div>
                <h2 className={styles.h2}>{sys.title}</h2>
                <p className={styles.body}>{sys.description}</p>
                <div className={styles.actions}>
                  <ActionButton variant="primary" href={sys.url} cursor="Open">
                    Open Site
                  </ActionButton>
                </div>
              </div>

              {sys.isEmbeddable ? (
                <div style={{ borderRadius: "10px", overflow: "hidden", border: "1px solid var(--line)", minHeight: "280px", background: "var(--c-ink-950)" }}>
                  <iframe src={sys.embedUrl ?? sys.url} title={`${sys.title} live preview`} loading="lazy" style={{ width: "100%", height: "280px", border: 0, display: "block" }} />
                </div>
              ) : (
                <div
                  style={{
                    borderRadius: "10px",
                    border: "1px solid var(--line)",
                    minHeight: "240px",
                    display: "grid",
                    placeItems: "center",
                    textAlign: "center",
                    gap: "10px",
                    alignContent: "center",
                    color: "var(--text-muted)",
                    padding: "24px",
                    background: "var(--c-ink-950)",
                  }}
                >
                  <span style={{ fontSize: "12px", fontFamily: "var(--font-mono)", letterSpacing: "0.06em", color: "var(--text-secondary)" }}>
                    {(() => {
                      try {
                        return new URL(sys.url).host;
                      } catch {
                        return sys.url;
                      }
                    })()}
                  </span>
                  <p style={{ margin: 0, maxWidth: "34ch", fontSize: "14px", lineHeight: 1.55 }}>
                    Inline preview is restricted by this site&apos;s security headers (CSP / X-Frame-Options). Open it directly in a new tab.
                  </p>
                  <ActionButton variant="secondary" href={sys.url} cursor="Open">
                    Launch {sys.title}
                  </ActionButton>
                </div>
              )}
            </div>
          </SpotlightCard>
        ))}
      </div>
    </section>
  );
}
