import { FormattedText } from "../../../components/FormattedText";
import type { LeadSelfContent } from "../../../lib/leadSelfContent";
import { XP_COPY } from "../../copy";
import { useStage } from "../../engine/StageContext";
import type { ChapterModule, ChapterRenderProps } from "../../engine/types";
import { ActionButton } from "../../ui/ActionButton";
import { KineticHeading } from "../../ui/KineticHeading";
import { LensImage } from "../../ui/LensImage";
import { SpotlightCard } from "../../ui/SpotlightCard";
import { TiltCard } from "../../ui/TiltCard";
import styles from "../home/chapters.module.css";

function L01Journey({ content, active }: { content: LeadSelfContent } & ChapterRenderProps) {
  const { intro, contextParagraphs } = content;
  return (
    <div className={styles.wrap}>
      <div className={styles.split}>
        <div>
          <p className={styles.eyebrow} data-in>
            <span className={styles.rule} />
            <span>{intro.subtitle}</span>
          </p>
          <KineticHeading
            as="h1"
            text={intro.title}
            active={active}
            className={styles.title}
            style={{ textAlign: intro.titleAlign }}
            tabIndex={-1}
          />
          {intro.bodyParagraphs.map((p, idx) => (
            <p key={idx} className={styles.lede} style={{ textAlign: intro.bodyAlign }} data-in>
              <FormattedText text={p} />
            </p>
          ))}
          <div className={styles.grid2} data-in>
            {contextParagraphs.map((ctx, i) => (
              <SpotlightCard key={i}>
                <p className={styles.body} style={{ margin: 0, fontSize: "var(--t-small)" }}>
                  <FormattedText text={ctx} />
                </p>
              </SpotlightCard>
            ))}
          </div>
        </div>

        <div style={{ maxWidth: "420px" }} data-in>
          <LensImage src={intro.image} alt="Oktavianus Samuel Minarto" ratio="4 / 5" />
        </div>
      </div>
    </div>
  );
}

function L02Beyond({ content, active }: { content: LeadSelfContent } & ChapterRenderProps) {
  const { identity } = content;
  return (
    <div className={styles.wrap} style={{ maxWidth: "48rem" }}>
      <p className={styles.eyebrow} data-in>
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
        <p key={idx} className={styles.lede} style={{ textAlign: identity.bodyAlign }} data-in>
          <FormattedText text={p} />
        </p>
      ))}
    </div>
  );
}

function L03White({ content, active, step }: { content: LeadSelfContent } & ChapterRenderProps) {
  const { mode } = useStage();
  const isDoc = mode === "document";
  const { colorCode, strengths } = content;
  const strengthLabels = strengths.title.split(":").slice(1).join(":").split("&").map((s) => s.trim()).filter(Boolean);

  return (
    <div className={styles.wrap} style={{ display: "grid", gap: isDoc ? "48px" : 0 }}>
      {(step === 0 || isDoc) && colorCode.published ? (
        <div className={styles.split}>
          <div>
            <p className={styles.eyebrow} data-in>
              <span className={styles.rule} />
              <span>Color Code</span>
            </p>
            <KineticHeading
              as="h2"
              text={colorCode.title}
              active={active}
              className={styles.title}
              style={{ textAlign: colorCode.titleAlign }}
              tabIndex={-1}
            />
            {colorCode.bodyParagraphs.map((p, idx) => (
              <p
                key={idx}
                className={idx === colorCode.bodyParagraphs.length - 1 ? styles.voiceLg : styles.lede}
                style={{
                  textAlign: colorCode.bodyAlign,
                  marginTop: "18px",
                  color: idx === colorCode.bodyParagraphs.length - 1 ? "var(--text)" : "var(--text-muted)",
                }}
                data-in
              >
                <FormattedText text={p} />
              </p>
            ))}
          </div>

          <div style={{ display: "grid", placeItems: "center" }} aria-hidden="true">
            <div
              style={{
                width: "min(280px, 60vw)",
                aspectRatio: "1",
                borderRadius: "50%",
                background: "rgb(242 240 234 / 0.08)",
                border: "1px solid var(--line-strong)",
                display: "grid",
                placeItems: "center",
                fontFamily: "var(--f-display)",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                fontSize: "13px",
              }}
            >
              White · Steady
            </div>
          </div>
        </div>
      ) : null}

      {(step === 1 || isDoc || !colorCode.published) && strengths.published ? (
        <div className={styles.split}>
          <div>
            <p className={styles.eyebrow}>
              <span className={styles.rule} />
              <span>Signature Strengths</span>
            </p>
            <KineticHeading
              as="h2"
              text={strengths.title}
              active={active}
              className={styles.title}
              style={{ textAlign: strengths.titleAlign }}
              tabIndex={-1}
            />
            {strengths.bodyParagraphs.map((p, idx) => (
              <p key={idx} className={styles.body} style={{ textAlign: strengths.bodyAlign }}>
                <FormattedText text={p} />
              </p>
            ))}
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "18px", justifyContent: "center" }}>
            {(strengthLabels.length >= 2 ? strengthLabels : ["Social Intelligence", "Perseverance"]).map((lbl) => (
              <div
                key={lbl}
                style={{
                  width: "164px",
                  aspectRatio: "1",
                  borderRadius: "50%",
                  border: "1px solid var(--line-strong)",
                  background: "rgb(242 240 234 / 0.05)",
                  display: "grid",
                  placeItems: "center",
                  padding: "16px",
                  textAlign: "center",
                  fontFamily: "var(--f-display)",
                  fontWeight: 600,
                }}
              >
                {lbl}
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function L04Connects({ content, active }: { content: LeadSelfContent } & ChapterRenderProps) {
  const { interestStrengthPattern } = content;
  return (
    <div className={styles.wrap} id={interestStrengthPattern.anchor}>
      <p className={styles.eyebrow} data-in>
        <span className={styles.rule} />
        <span>{interestStrengthPattern.subtitle}</span>
      </p>
      <KineticHeading
        as="h2"
        text={interestStrengthPattern.title}
        active={active}
        className={styles.title}
        style={{ textAlign: interestStrengthPattern.titleAlign }}
        tabIndex={-1}
      />
      {interestStrengthPattern.bodyParagraphs.map((p, idx) => (
        <p key={idx} className={styles.body} style={{ textAlign: interestStrengthPattern.bodyAlign }} data-in>
          <FormattedText text={p} />
        </p>
      ))}
      <div className={styles.grid3} data-in>
        {interestStrengthPattern.cards.map((card) => (
          <TiltCard key={card.title} maxTilt={7}>
            <strong style={{ display: "block", fontFamily: "var(--f-display)", marginBottom: "8px" }}>
              {card.title}
            </strong>
            <span style={{ fontSize: "var(--t-small)", color: "var(--text-muted)" }}>
              <FormattedText text={card.text} />
            </span>
          </TiltCard>
        ))}
      </div>
    </div>
  );
}

function L05Symbol({ content, active, step }: { content: LeadSelfContent } & ChapterRenderProps) {
  const { mode } = useStage();
  const isDoc = mode === "document";
  const { selfSymbol } = content;

  return (
    <div className={styles.wrap} style={{ maxWidth: "46rem" }}>
      <p className={styles.eyebrow} data-in>
        <span className={styles.rule} />
        <span>{selfSymbol.subtitle}</span>
      </p>
      <KineticHeading
        as="h2"
        text={selfSymbol.title}
        active={active}
        className={styles.display}
        style={{ textAlign: selfSymbol.titleAlign }}
        tabIndex={-1}
      />

      {step === 0 && !isDoc ? (
        selfSymbol.bodyParagraphs.slice(0, 1).map((p, idx) => (
          <p key={idx} className={styles.lede} style={{ textAlign: selfSymbol.bodyAlign }}>
            <FormattedText text={p} />
          </p>
        ))
      ) : (
        selfSymbol.bodyParagraphs.map((p, idx) => (
          <p key={idx} className={idx === 0 ? styles.lede : styles.body} style={{ textAlign: selfSymbol.bodyAlign }}>
            <FormattedText text={p} />
          </p>
        ))
      )}
    </div>
  );
}

function L06Support({ content, active }: { content: LeadSelfContent } & ChapterRenderProps) {
  const { empathy } = content;
  return (
    <div className={styles.wrap}>
      <div className={styles.split}>
        <div style={{ maxWidth: "420px" }} data-in>
          <LensImage src={empathy.image} alt="PLD UB volunteer documentation" ratio="4 / 5" />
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
        </div>
      </div>
    </div>
  );
}

function L07Mission({ content, active }: { content: LeadSelfContent } & ChapterRenderProps) {
  const { mission } = content;
  return (
    <div className={styles.wrap} style={{ maxWidth: "48rem" }}>
      <p className={styles.eyebrow} data-in>
        <span className={styles.rule} />
        <span>{mission.subtitle}</span>
      </p>
      <KineticHeading
        as="h2"
        text={mission.title}
        active={active}
        className={styles.title}
        style={{ textAlign: mission.titleAlign }}
        tabIndex={-1}
      />
      {mission.bodyParagraphs.map((p, idx) => (
        <p key={idx} className={idx === 0 ? styles.lede : styles.body} style={{ textAlign: mission.bodyAlign }} data-in>
          <FormattedText text={p} />
        </p>
      ))}
    </div>
  );
}

function L08Evidence({ content, active }: { content: LeadSelfContent } & ChapterRenderProps) {
  const { evidence } = content;
  return (
    <div className={styles.wrap}>
      <p className={styles.eyebrow} data-in>
        <span className={styles.rule} />
        <span>{evidence.subtitle}</span>
      </p>
      <KineticHeading
        as="h2"
        text={evidence.title}
        active={active}
        className={styles.title}
        style={{ textAlign: evidence.titleAlign }}
        tabIndex={-1}
      />
      {evidence.bodyParagraphs.map((p, idx) => (
        <p key={idx} className={styles.lede} style={{ textAlign: evidence.bodyAlign }} data-in>
          <FormattedText text={p} />
        </p>
      ))}
      <div className={styles.grid4} data-in>
        {evidence.cards.map((card, i) => (
          <SpotlightCard key={card.title}>
            <span className={styles.code} style={{ fontSize: "12px", color: "var(--signal)" }}>
              {String(i + 1).padStart(2, "0")}
            </span>
            <h3 className={styles.h3} style={{ margin: "8px 0 8px", fontSize: "1.15rem" }}>
              {card.title}
            </h3>
            <p className={styles.body} style={{ margin: 0, fontSize: "var(--t-small)" }}>
              <FormattedText text={card.text} />
            </p>
          </SpotlightCard>
        ))}
      </div>
    </div>
  );
}

function L09Closing({ content, active }: { content: LeadSelfContent } & ChapterRenderProps) {
  const { closing } = content;
  return (
    <div className={styles.wrap} style={{ maxWidth: "48rem" }}>
      <p className={styles.eyebrow} data-in>
        <span className={styles.rule} />
        <span>Lead Self</span>
      </p>
      <KineticHeading
        as="h2"
        text={closing.title}
        active={active}
        className={styles.display}
        style={{ textAlign: closing.titleAlign }}
        tabIndex={-1}
      />
      {closing.bodyParagraphs.map((p, idx) => (
        <p key={idx} className={idx === closing.bodyParagraphs.length - 1 ? styles.voiceLg : styles.lede} style={{ textAlign: closing.bodyAlign, marginTop: "20px", color: idx === closing.bodyParagraphs.length - 1 ? "var(--text)" : "var(--text-muted)" }} data-in>
          <FormattedText text={p} />
        </p>
      ))}
      <div className={styles.actions} data-in>
        <ActionButton variant="primary" cursor="Back" to="/">
          {XP_COPY.backToStory}
        </ActionButton>
        <ActionButton variant="secondary" cursor="Open" to="/projects">
          {XP_COPY.viewProjects}
        </ActionButton>
      </div>
    </div>
  );
}

export function buildLeadSelfChapters(content: LeadSelfContent): ChapterModule[] {
  const list: ChapterModule[] = [];

  if (content.intro.published) {
    list.push({
      id: "journey",
      label: "The journey",
      act: "Journey",
      surface: "ink",
      steps: 1,
      transition: "sheet-lift",
      anchors: [content.intro.anchor],
      scene: () => ({ preset: "standby" }),
      Component: (props) => <L01Journey content={content} {...props} />,
    });
  }

  if (content.identity.published) {
    list.push({
      id: "beyond",
      label: "Beyond labels",
      act: "Journey",
      surface: "ink",
      steps: 1,
      transition: "depth-zoom",
      anchors: [content.identity.anchor],
      scene: () => ({ preset: "assemble" }),
      Component: (props) => <L02Beyond content={content} {...props} />,
    });
  }

  if (content.colorCode.published || content.strengths.published) {
    list.push({
      id: "white",
      label: "White and steady",
      act: "Pattern",
      surface: "graphite",
      steps: content.colorCode.published && content.strengths.published ? 2 : 1,
      transition: "split-curtain",
      anchors: [content.colorCode.anchor, content.strengths.anchor],
      scene: () => ({ preset: "standby" }),
      Component: (props) => <L03White content={content} {...props} />,
    });
  }

  if (content.interestStrengthPattern.published) {
    list.push({
      id: "connects",
      label: "How it connects",
      act: "Pattern",
      surface: "ink",
      steps: 1,
      transition: "slide-deck",
      anchors: [content.interestStrengthPattern.anchor],
      scene: () => ({ preset: "scattered-half" }),
      Component: (props) => <L04Connects content={content} {...props} />,
    });
  }

  if (content.selfSymbol.published) {
    list.push({
      id: "symbol",
      label: "Core Server",
      act: "Pattern",
      surface: "ink",
      steps: content.selfSymbol.bodyParagraphs.length > 1 ? 2 : 1,
      transition: "iris-reveal",
      anchors: [content.selfSymbol.anchor, "self-symbol"],
      scene: (s) => ({ preset: "symbol", overrides: { stream: s === 1 ? 1 : 0 } }),
      Component: (props) => <L05Symbol content={content} {...props} />,
    });
  }

  if (content.empathy.published) {
    list.push({
      id: "support",
      label: "Quiet support",
      act: "Practice",
      surface: "graphite",
      steps: 1,
      transition: "sheet-lift",
      anchors: [content.empathy.anchor],
      scene: () => ({ preset: "standby" }),
      Component: (props) => <L06Support content={content} {...props} />,
    });
  }

  if (content.mission.published) {
    list.push({
      id: "from-here",
      label: "From here",
      act: "Practice",
      surface: "ink",
      steps: 1,
      transition: "split-curtain",
      anchors: [content.mission.anchor],
      scene: () => ({ preset: "mission" }),
      Component: (props) => <L07Mission content={content} {...props} />,
    });
  }

  if (content.evidence.published) {
    list.push({
      id: "real-life",
      label: "In real life",
      act: "Practice",
      surface: "ink",
      steps: 1,
      transition: "depth-zoom",
      anchors: [content.evidence.anchor],
      scene: () => ({ preset: "side-dim" }),
      Component: (props) => <L08Evidence content={content} {...props} />,
    });
  }

  if (content.closing.published) {
    list.push({
      id: "being-built",
      label: "Still being built",
      act: "Practice",
      surface: "ink",
      steps: 1,
      transition: "iris-reveal",
      anchors: [content.closing.anchor],
      scene: () => ({ preset: "closing" }),
      Component: (props) => <L09Closing content={content} {...props} />,
    });
  }

  return list;
}
