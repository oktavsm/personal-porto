import { useState } from "react";
import { FormattedText } from "../../../components/FormattedText";
import type { HomeContent } from "../../../lib/homeContent";
import type { ChapterModule, ChapterRenderProps } from "../../engine/types";
import { KineticHeading } from "../../ui/KineticHeading";
import { LensImage } from "../../ui/LensImage";
import { SpotlightCard } from "../../ui/SpotlightCard";
import styles from "./chapters.module.css";

function H08Empathy({ content, active }: { content: HomeContent } & ChapterRenderProps) {
  const { empathy } = content;
  const [activeIdx, setActiveIdx] = useState<number>(0);

  return (
    <div className={styles.wrap}>
      <div className={styles.split}>
        <div style={{ maxWidth: "430px" }} data-in>
          <LensImage
            src={empathy.image}
            alt="Volunteer experience at Pusat Layanan Disabilitas UB"
            caption="PLD UB"
            ratio="4 / 5"
          />
        </div>

        <div>
          <p className={styles.eyebrow} data-in>
            <span className={styles.rule} />
            <span>{empathy.subtitle}</span>
          </p>
          <KineticHeading
            as="h2"
            text={empathy.title}
            active={active}
            className={styles.title}
            style={{ textAlign: empathy.titleAlign }}
            tabIndex={-1}
          />
          {empathy.bodyParagraphs.map((p, idx) => (
            <p key={idx} className={styles.lede} style={{ textAlign: empathy.bodyAlign }} data-in>
              <FormattedText text={p} />
            </p>
          ))}

          <div className={styles.grid2} data-in>
            {empathy.keywords.map((item, idx) => {
              const open = activeIdx === idx;
              return (
                <SpotlightCard key={item.title}>
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setActiveIdx(idx)}
                    onMouseEnter={() => setActiveIdx(idx)}
                    onFocus={() => setActiveIdx(idx)}
                    style={{
                      width: "100%",
                      minHeight: "44px",
                      textAlign: "left",
                      background: "none",
                      border: 0,
                      padding: 0,
                      color: "inherit",
                      cursor: "pointer",
                    }}
                  >
                    <strong
                      style={{
                        display: "block",
                        fontFamily: "var(--f-display)",
                        fontSize: "1.15rem",
                        color: open ? "var(--signal)" : "var(--text)",
                        transition: "color 0.25s ease",
                      }}
                    >
                      {item.title}
                    </strong>
                    <span
                      style={{
                        display: "block",
                        marginTop: "6px",
                        fontSize: "var(--t-small)",
                        color: "var(--text-muted)",
                      }}
                    >
                      <FormattedText text={item.text} />
                    </span>
                  </button>
                </SpotlightCard>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export function createH08Empathy(content: HomeContent): ChapterModule {
  return {
    id: "empathy",
    label: "Seeing people",
    act: "Becoming",
    surface: "graphite",
    steps: 1,
    transition: "sheet-lift",
    anchors: [content.empathy.anchor],
    scene: () => ({ preset: "standby" }),
    Component: (props) => <H08Empathy content={content} {...props} />,
  };
}
