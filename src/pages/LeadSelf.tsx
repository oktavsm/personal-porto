import { lazy, Suspense } from "react";
import { useLocation } from "react-router-dom";
import { FormattedText } from "../components/FormattedText";
import { SectionHeader } from "../components/SectionHeader";
import { Card } from "../components/ui/Card";
import { experienceEnabled } from "../experience/flags";
import { useLeadSelfContent } from "../lib/leadSelfContent";

const LeadSelfStage = lazy(() => import("../experience/stages/LeadSelfStage"));

export function LeadSelf() {
  const location = useLocation();
  if (experienceEnabled(location.search)) {
    return (
      <Suspense fallback={null}>
        <LeadSelfStage />
      </Suspense>
    );
  }

  return <LegacyLeadSelf />;
}

function LegacyLeadSelf() {
  const { content } = useLeadSelfContent();
  const {
    contextParagraphs,
    intro,
    identity,
    colorCode,
    strengths,
    interestStrengthPattern,
    selfSymbol,
    empathy,
    mission,
    evidence,
    closing,
  } = content;

  return (
    <section className="page-section">
      <div className="container">
        <SectionHeader
          kicker={intro.subtitle}
          title={intro.title}
          description={intro.body}
          titleAlign={intro.titleAlign}
          descriptionAlign={intro.bodyAlign}
        />

        <Card className="leadself-context-card">
          {contextParagraphs.map((paragraph) => (
            <p key={paragraph}>
              <FormattedText text={paragraph} />
            </p>
          ))}
        </Card>

        <div className="leadself-grid">
          <Card className="identity-card">
            <div className="section-kicker">{identity.subtitle}</div>
            <h2 style={{ textAlign: identity.titleAlign }}>{identity.title}</h2>
            {identity.bodyParagraphs.map((paragraph, index) => (
              <p key={`${paragraph}-${index}`} style={{ textAlign: identity.bodyAlign }}>
                <FormattedText text={paragraph} />
              </p>
            ))}
          </Card>
          <Card className="image-card">
            <img src={intro.image} alt="Oktavianus Samuel Minarto" />
          </Card>
        </div>

        <div className="grid grid-2">
          <Card>
            <h3 style={{ textAlign: colorCode.titleAlign }}>{colorCode.title}</h3>
            {colorCode.bodyParagraphs.map((paragraph, index) => (
              <p key={`${paragraph}-${index}`} style={{ textAlign: colorCode.bodyAlign }}>
                <FormattedText text={paragraph} />
              </p>
            ))}
          </Card>
          <Card>
            <h3 style={{ textAlign: strengths.titleAlign }}>{strengths.title}</h3>
            {strengths.bodyParagraphs.map((paragraph, index) => (
              <p key={`${paragraph}-${index}`} style={{ textAlign: strengths.bodyAlign }}>
                <FormattedText text={paragraph} />
              </p>
            ))}
          </Card>
        </div>

        <Card className="leadself-pattern-card" id={interestStrengthPattern.anchor}>
          <div className="section-kicker">{interestStrengthPattern.subtitle}</div>
          <h2 style={{ textAlign: interestStrengthPattern.titleAlign }}>{interestStrengthPattern.title}</h2>
          {interestStrengthPattern.bodyParagraphs.map((paragraph, index) => (
            <p key={`${paragraph}-${index}`} style={{ textAlign: interestStrengthPattern.bodyAlign }}>
              <FormattedText text={paragraph} />
            </p>
          ))}
          <div className="leadself-pattern-grid" aria-label="Interest and strength pattern cards">
            {interestStrengthPattern.cards.map((card) => (
              <div className="leadself-pattern-item" key={card.title}>
                <strong>{card.title}</strong>
                <span><FormattedText text={card.text} /></span>
              </div>
            ))}
          </div>
        </Card>

        <div className="containerless-split" id="self-symbol">
          <div>
            <div className="section-kicker">{selfSymbol.subtitle}</div>
            <h2 style={{ textAlign: selfSymbol.titleAlign }}>{selfSymbol.title}</h2>
            {selfSymbol.bodyParagraphs.map((paragraph, index) => (
              <p key={`${paragraph}-${index}`} style={{ textAlign: selfSymbol.bodyAlign }}>
                <FormattedText text={paragraph} />
              </p>
            ))}
          </div>
          <div className="self-symbol-visual" aria-label="Core Server self-symbol illustration">
            <img src={selfSymbol.image} alt="Core Server self-symbol" />
          </div>
        </div>

        <Card className="reflection-card">
          <div className="section-kicker">{empathy.subtitle}</div>
          <h2 style={{ textAlign: empathy.titleAlign }}>{empathy.title}</h2>
          {empathy.bodyParagraphs.map((paragraph, index) => (
            <p key={`${paragraph}-${index}`} style={{ textAlign: empathy.bodyAlign }}>
              <FormattedText text={paragraph} />
            </p>
          ))}
          <img src={empathy.image} alt="PLD UB volunteer documentation" />
        </Card>

        <Card className="mission-card">
          <div className="section-kicker">{mission.subtitle}</div>
          <h2 style={{ textAlign: mission.titleAlign }}>{mission.title}</h2>
          {mission.bodyParagraphs.map((paragraph, index) => (
            <p key={`${paragraph}-${index}`} style={{ textAlign: mission.bodyAlign }}>
              <FormattedText text={paragraph} />
            </p>
          ))}
        </Card>

        <SectionHeader
          kicker={evidence.subtitle}
          title={evidence.title}
          description={evidence.body}
          titleAlign={evidence.titleAlign}
          descriptionAlign={evidence.bodyAlign}
        />
        <div className="grid grid-4">
          {evidence.cards.map((card) => (
            <Card key={card.title}>
              <h3>{card.title}</h3>
              <p><FormattedText text={card.text} /></p>
            </Card>
          ))}
        </div>

        <Card className="closing-reflection-card">
          <h2 style={{ textAlign: closing.titleAlign }}>{closing.title}</h2>
          {closing.bodyParagraphs.map((paragraph, index) => (
            <p key={`${paragraph}-${index}`} style={{ textAlign: closing.bodyAlign }}>
              <FormattedText text={paragraph} />
            </p>
          ))}
        </Card>
      </div>
    </section>
  );
}
