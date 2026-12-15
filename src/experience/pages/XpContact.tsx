import { useEffect, useMemo, useState } from "react";
import { publicApi, type PublicContactLink } from "../../lib/publicApi";
import { ActionButton } from "../ui/ActionButton";
import { KineticHeading } from "../ui/KineticHeading";
import { RollText } from "../ui/RollText";
import { SpotlightCard } from "../ui/SpotlightCard";
import styles from "./pages.module.css";

const FALLBACK_CONTACTS: PublicContactLink[] = [
  {
    id: "email",
    type: "email",
    label: "Email",
    value: "oktaavsm@student.ub.ac.id",
    url: "mailto:oktaavsm@student.ub.ac.id",
    isPrimary: true,
    sortOrder: 0,
  },
  { id: "github", type: "github", label: "GitHub", url: "https://github.com/oktavsm", isPrimary: false, sortOrder: 1 },
  { id: "linkedin", type: "linkedin", label: "LinkedIn", url: "https://www.linkedin.com/in/oktaavsm/", isPrimary: false, sortOrder: 2 },
  { id: "instagram", type: "instagram", label: "Instagram", url: "https://instagram.com/oktaavsm", isPrimary: false, sortOrder: 3 },
];

export default function XpContact() {
  const [apiContacts, setApiContacts] = useState<PublicContactLink[] | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    publicApi
      .contact()
      .then((res) => {
        if (active && res.data.length > 0) setApiContacts(res.data);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const contacts = apiContacts && apiContacts.length > 0 ? apiContacts : FALLBACK_CONTACTS;
  const primary = useMemo(() => contacts.find((c) => c.isPrimary) ?? contacts[0], [contacts]);
  const secondary = contacts.filter((c) => c.id !== primary.id);
  const copyText = primary.value ?? primary.url;

  return (
    <section className={styles.page}>
      <p className={styles.eyebrow}>
        <span className={styles.rule} />
        <span>Contact</span>
      </p>
      <KineticHeading as="h1" text="Let's connect around useful systems" className={styles.title} />
      <p className={styles.lede}>
        Reach out for internship opportunities, collaborations, mentoring, project discussions, or anything related to software, Android, AI, automation, and networks.
      </p>

      <div className={styles.grid2} style={{ marginTop: "32px" }}>
        <SpotlightCard>
          <span className={styles.readingLabel}>{primary.label}</span>
          <p className={styles.h3} style={{ marginTop: "10px", wordBreak: "break-word", userSelect: "all" }}>
            {copyText}
          </p>
          <div className={styles.actions}>
            <ActionButton variant="primary" href={primary.url} cursor="Write">
              Open {primary.label}
            </ActionButton>
            <ActionButton
              variant="secondary"
              onClick={() => {
                void navigator.clipboard?.writeText(copyText);
                setCopied(true);
                window.setTimeout(() => setCopied(false), 1800);
              }}
            >
              {copied ? "Copied" : "Copy address"}
            </ActionButton>
          </div>
        </SpotlightCard>

        <SpotlightCard>
          <span className={styles.readingLabel}>Channels</span>
          <ul style={{ listStyle: "none", margin: "var(--space-3) 0 0", padding: 0, display: "grid", gap: "var(--space-2)" }}>
            {secondary.map((item) => (
              <li key={item.id} style={{ borderTop: "1px solid var(--line)" }}>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  data-cursor="Open"
                  className={styles.channelRowLink}
                >
                  <RollText text={item.label} />
                  <span style={{ fontSize: "13px", color: "var(--text-muted)", fontFamily: "var(--f-body)" }}>↗</span>
                </a>
              </li>
            ))}
          </ul>
        </SpotlightCard>
      </div>
    </section>
  );
}
