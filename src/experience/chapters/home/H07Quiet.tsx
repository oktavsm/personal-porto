import { FormattedText } from "../../../components/FormattedText";
import type { HomeContent } from "../../../lib/homeContent";
import { useStage } from "../../engine/StageContext";
import type { ChapterModule, ChapterRenderProps } from "../../engine/types";
import { KineticHeading } from "../../ui/KineticHeading";
import styles from "./chapters.module.css";

const FRAGMENT_POSITIONS = [
  { left: "6%", top: "16%" },
  { left: "66%", top: "14%" },
  { left: "74%", top: "46%" },
  { left: "8%", top: "74%" },
  { left: "58%", top: "78%" },
  { left: "34%", top: "10%" },
];

function H07Quiet({ content, active, step }: { content: HomeContent } & ChapterRenderProps) {
  const { mode } = useStage();
  const isDoc = mode === "document";
  const { quietPattern, identity } = content;
  // Extract short fragment labels dynamically from sentence list without breaking if copy changes
  const fragmentParagraph = quietPattern.bodyParagraphs.find((p) => p.split(".").length >= 3) ?? "";
  const fragments = fragmentParagraph
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && s.length <= 48)
    .slice(0, 6);

  return (
    <div className={styles.wrap} style={{ position: "relative" }}>
      {step === 0 && !isDoc && fragments.length > 0 ? (
        <div className={styles.fragments} aria-hidden="true">
          {fragments.map((frag, idx) => (
            <span key={frag} className={styles.frag} style={FRAGMENT_POSITIONS[idx % FRAGMENT_POSITIONS.length]}>
              {frag}
            </span>
          ))}
        </div>
      ) : null}

      <div style={{ position: "relative", zIndex: 1, maxWidth: "46rem", display: "grid", gap: isDoc ? "36px" : 0 }}>
        {(step === 0 || isDoc) && quietPattern.published ? (
          <div>
            <p className={styles.eyebrow} data-in>
              <span className={styles.rule} />
              <span>The quiet pattern</span>
            </p>
            {quietPattern.bodyParagraphs.map((p, idx) => (
              <p
                key={idx}
                className={idx === 0 ? styles.voiceLg : styles.lede}
                style={{ color: idx % 2 === 1 ? "var(--text-muted)" : "var(--text)" }}
              >
                <FormattedText text={p} />
              </p>
            ))}
          </div>
        ) : null}

        {(step === 1 || isDoc || !quietPattern.published) && identity.published ? (
          <div>
            <p className={styles.eyebrow}>
              <span className={styles.rule} />
              <span>{identity.subtitle}</span>
            </p>
            <KineticHeading
              as="h2"
              text={identity.title}
              active={active}
              className={styles.display}
              style={{ textAlign: identity.titleAlign }}
              tabIndex={-1}
            />
            {identity.bodyParagraphs.map((p, idx) => (
              <p key={idx} className={styles.lede} style={{ textAlign: identity.bodyAlign }}>
                <FormattedText text={p} />
              </p>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}

export function createH07Quiet(content: HomeContent): ChapterModule {
  return {
    id: "quiet",
    label: "What stayed quiet",
    act: "Becoming",
    surface: "ink",
    steps: content.quietPattern.published && content.identity.published ? 2 : 1,
    transition: "depth-zoom",
    anchors: [content.quietPattern.anchor, content.identity.anchor],
    scene: (s) => ({
      preset: s === 0 ? "scattered" : "assemble",
      overrides: s === 0 ? { assemble: 0, scatterOpacity: 0.85, led: 0.15 } : undefined,
    }),
    Component: (props) => <H07Quiet content={content} {...props} />,
  };
}
