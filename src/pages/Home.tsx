import { ArrowRight, Compass, Download, Mail } from "lucide-react";
import { Fragment, lazy, Suspense, useState } from "react";
import { useLocation } from "react-router-dom";
import { ExperienceCard } from "../components/ExperienceCard";
import { FormattedText } from "../components/FormattedText";
import { HomeMusicSection } from "../components/MusicPlayer";
import { ProjectCard } from "../components/ProjectCard";
import { RouteTurningPointSection } from "../components/RouteTurningPointSection";
import { SectionHeader } from "../components/SectionHeader";
import { ServerVisual } from "../components/ServerVisual";
import { CoreServerMap } from "../components/interactive/CoreServerMap";
import { PortfolioExplorer, PortfolioExplorerModal } from "../components/interactive/PortfolioExplorer";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { media } from "../data/media";
import { experienceEnabled } from "../experience/flags";
import { ctaTarget, useHomeContent } from "../lib/homeContent";

const HomeStage = lazy(() => import("../experience/stages/HomeStage"));

export function Home() {
  const location = useLocation();
  if (experienceEnabled(location.search)) {
    return (
      <Suspense fallback={null}>
        <HomeStage />
      </Suspense>
    );
  }

  return <LegacyHome />;
}

function LegacyHome() {
  const [isExplorerOpen, setIsExplorerOpen] = useState(false);
  const { content } = useHomeContent();
  const {
    hero,
    whoNow,
    earlyStory,
    chosenPath,
    ssnRoute,
    turning,
    rebuilding,
    manyThings,
    quietPattern,
    identity,
    empathy,
    values,
    mission,
    featuredProjects,
    featuredExperiences,
    coreMap,
    music,
    explorer,
    routeModal,
    closing,
  } = content;

  return (
    <>
      <section className="hero-section" id={hero.anchor}>
        <div className="container hero-grid">
          <div className="hero-copy-wrap">
            <h1>
              {hero.titleLines.map((line) => (
                <Fragment key={line}>
                  {line}
                  <br />
                </Fragment>
              ))}
              <span>{hero.answerLine}</span>
            </h1>
            <p className="hero-copy">
              {hero.leadParagraphs.map((paragraph, index) => (
                <span key={paragraph}>
                  {index > 0 ? (
                    <>
                      <br />
                      <br />
                    </>
                  ) : null}
                  <FormattedText text={paragraph} />
                </span>
              ))}
            </p>
            <div className="hero-premise">
              <FormattedText text={hero.premise} />
            </div>
            <div className="tagline"><FormattedText text={hero.tagline} /></div>
            <div className="hero-highlight-grid" aria-label="Portfolio profile highlights">
              {hero.highlights.map((item) => (
                <div className="hero-highlight-card" key={item.title}>
                  <strong>{item.title}</strong>
                  <span><FormattedText text={item.text} /></span>
                </div>
              ))}
            </div>
            <div className="actions">
              <Button {...ctaTarget(hero.primaryCtaHref)} variant="primary">
                {hero.primaryCtaLabel} <ArrowRight size={16} />
              </Button>
              <Button {...ctaTarget(hero.identityCtaHref)}>{hero.identityCtaLabel}</Button>
              <Button {...ctaTarget(hero.secondaryCtaHref)}>{hero.secondaryCtaLabel}</Button>
              <button className="quick-route-button" type="button" onClick={() => setIsExplorerOpen(true)}>
                <Compass size={16} /> {hero.tertiaryCtaLabel}
              </button>
            </div>
          </div>
          <div className="hero-visual-stack">
            <div className="profile-strip hero-profile-card">
              <img src={hero.profileImage} alt="Oktavianus Samuel Minarto" />
              <div>
                <strong>{hero.profileName}</strong>
                <span><FormattedText text={hero.profileHeadline} /></span>
                <span><FormattedText text={hero.profileMeta} /></span>
                <span><FormattedText text={hero.profileTags} /></span>
              </div>
            </div>
            <div className="server-symbol-card">
              <ServerVisual />
              <div className="symbol-caption">
                <strong>{hero.symbolTitle}</strong>
                <span><FormattedText text={hero.symbolBody} /></span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="who-now-section" id={whoNow.anchor}>
        <div className="container who-now-grid">
          <Card className="who-now-photo-card">
            <img src={whoNow.image} alt={hero.profileName} loading="lazy" />
            <div>
              <strong>{hero.profileName}</strong>
              <span><FormattedText text={hero.profileHeadline} /></span>
            </div>
          </Card>
          <div className="who-now-content">
            <div className="section-kicker">{whoNow.subtitle}</div>
            <h2 style={{ textAlign: whoNow.titleAlign }}>{whoNow.title}</h2>
            {whoNow.bodyParagraphs.map((paragraph, index) => (
              <p className="section-desc with-space" style={{ textAlign: whoNow.bodyAlign }} key={`${paragraph}-${index}`}>
                <FormattedText text={paragraph} />
              </p>
            ))}
            <div className="who-now-highlight-grid" aria-label="Current identity highlights">
              {whoNow.highlights.map((item) => (
                <Card className="who-now-highlight-card" key={item.title}>
                  <strong>{item.title}</strong>
                  <span><FormattedText text={item.text} /></span>
                </Card>
              ))}
            </div>
            <div className="actions">
              <Button {...ctaTarget(whoNow.primaryCtaHref)} variant="primary">
                {whoNow.primaryCtaLabel}
              </Button>
              <Button {...ctaTarget(whoNow.secondaryCtaHref)}>
                {whoNow.secondaryCtaLabel}
              </Button>
              <Button {...ctaTarget(whoNow.tertiaryCtaHref)}>
                {whoNow.tertiaryCtaLabel}
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section id={earlyStory.anchor}>
        <div className="container">
          <SectionHeader
            kicker={earlyStory.subtitle}
            title={earlyStory.title}
            description={earlyStory.body}
            titleAlign={earlyStory.titleAlign}
            descriptionAlign={earlyStory.bodyAlign}
          />
          <div className="memory-grid">
            {earlyStory.cards.map((card) => (
              <Card className="memory-card" key={card.title}>
                <img src={card.image} alt={card.title} loading="lazy" />
                <div>
                  <h3>{card.title}</h3>
                  <p><FormattedText text={card.text} /></p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section id={chosenPath.anchor}>
        <div className="container split">
          <div>
            <div className="section-kicker">{chosenPath.subtitle}</div>
            <h2 style={{ textAlign: chosenPath.titleAlign }}>{chosenPath.title}</h2>
            {chosenPath.leadParagraphs.map((paragraph, index) => (
              <p className="section-desc with-space" style={{ textAlign: chosenPath.bodyAlign }} key={`${paragraph}-${index}`}>
                <FormattedText text={paragraph} />
              </p>
            ))}
            <div className="highlight-line" style={{ textAlign: chosenPath.bodyAlign }}>
              <FormattedText text={chosenPath.highlightLine} />
            </div>
          </div>
          <div className="photo-collage">
            {chosenPath.images.map((image) => (
              <img src={image.image} alt={image.title} key={image.title} loading="lazy" />
            ))}
          </div>
        </div>
      </section>

      <section id={ssnRoute.anchor}>
        <div className="container">
          <SectionHeader
            kicker={ssnRoute.subtitle}
            title={ssnRoute.title}
            description={ssnRoute.body}
            titleAlign={ssnRoute.titleAlign}
            descriptionAlign={ssnRoute.bodyAlign}
          />
          <div className="selection-layout">
            <div className="grid grid-3">
              {ssnRoute.cards.map((card) => (
                <Card className="memory-card" key={card.title}>
                  <img src={card.image} alt={card.title} loading="lazy" />
                  <div>
                    <h3>{card.title}</h3>
                    <p><FormattedText text={card.text} /></p>
                  </div>
                </Card>
              ))}
            </div>
            <Card className="route-card">
              {ssnRoute.noteParagraphs.map((paragraph) => (
                <p key={paragraph}><FormattedText text={paragraph} /></p>
              ))}
            </Card>
          </div>
        </div>
      </section>

      <RouteTurningPointSection
        id={turning.anchor}
        kicker={turning.subtitle}
        title={turning.title}
        body={turning.body}
        highlightEnabled={turning.highlightEnabled}
        highlightText={turning.highlightText}
        timelineEnabled={turning.timelineEnabled}
        pivotTitle={turning.pivotTitle}
        pivotBody={turning.pivotBody}
        mediaEnabled={turning.mediaEnabled}
        mediaLayout={turning.mediaLayout}
        mediaTitle={turning.mediaTitle}
        mediaDescription={turning.mediaDescription}
        ctaLabel={turning.ctaLabel}
        ctaHref={turning.ctaHref}
        timelineItems={turning.timelineItems}
        mediaItems={turning.mediaItems}
      />

      <section id={rebuilding.anchor}>
        <div className="container split">
          <div>
            <div className="section-kicker">{rebuilding.subtitle}</div>
            <h2 style={{ textAlign: rebuilding.titleAlign }}>{rebuilding.title}</h2>
            {rebuilding.bodyParagraphs.map((paragraph, index) => (
              <p className="section-desc with-space" style={{ textAlign: rebuilding.bodyAlign }} key={`${paragraph}-${index}`}>
                <FormattedText text={paragraph} />
              </p>
            ))}
          </div>
          <Card className="image-card tall">
            <img src={rebuilding.image} alt="TELADAN scholarship journey" loading="lazy" />
          </Card>
        </div>
      </section>

      <section id={manyThings.anchor}>
        <div className="container split">
          <div>
            <div className="section-kicker">{manyThings.subtitle}</div>
            <h2 style={{ textAlign: manyThings.titleAlign }}>{manyThings.title}</h2>
            {manyThings.bodyParagraphs.map((paragraph, index) => (
              <p className="section-desc with-space" style={{ textAlign: manyThings.bodyAlign }} key={`${paragraph}-${index}`}>
                <FormattedText text={paragraph} />
              </p>
            ))}
          </div>
          <div className="stacked-photos">
            {manyThings.images.map((image) => (
              <img src={image.image} alt={image.title} key={image.title} loading="lazy" />
            ))}
          </div>
        </div>
      </section>

      <section id={quietPattern.anchor}>
        <div className="container narrative">
          {quietPattern.bodyParagraphs.map((paragraph, index) => (
            <p className={index % 2 === 1 ? "muted" : undefined} key={`${paragraph}-${index}`}>
              <FormattedText text={paragraph} />
            </p>
          ))}
        </div>
      </section>

      <section id={identity.anchor}>
        <div className="container">
          <Card className="identity-card">
            <div className="section-kicker">{identity.subtitle}</div>
            <h2 style={{ textAlign: identity.titleAlign }}>{identity.title}</h2>
            {identity.bodyParagraphs.map((paragraph, index) => (
              <p style={{ textAlign: identity.bodyAlign }} key={`${paragraph}-${index}`}>
                <FormattedText text={paragraph} />
              </p>
            ))}
          </Card>
        </div>
      </section>

      <section id={empathy.anchor}>
        <div className="container split">
          <div>
            <div className="section-kicker">{empathy.subtitle}</div>
            <h2 style={{ textAlign: empathy.titleAlign }}>{empathy.title}</h2>
            <div className="highlight-pills empathy-pills" aria-label="Empathy section keywords">
              {empathy.keywords.map((item) => (
                <span key={item.title}>{item.title}</span>
              ))}
            </div>
            {empathy.bodyParagraphs.map((paragraph, index) => (
              <p className="section-desc with-space" style={{ textAlign: empathy.bodyAlign }} key={`${paragraph}-${index}`}>
                <FormattedText text={paragraph} />
              </p>
            ))}
          </div>
          <Card className="image-card tall pld-photo-card">
            <img src={empathy.image} alt="Volunteer experience at Pusat Layanan Disabilitas UB" loading="lazy" />
          </Card>
        </div>
      </section>

      <section id={values.anchor}>
        <div className="container">
          <SectionHeader
            kicker={values.subtitle}
            title={values.title}
            description={values.body}
            titleAlign={values.titleAlign}
            descriptionAlign={values.bodyAlign}
          />
          <div className="grid grid-4">
            {values.cards.map((value) => (
              <Card key={value.title}>
                <h3>{value.title}</h3>
                <p><FormattedText text={value.text} /></p>
              </Card>
            ))}
          </div>
          <Card className="values-together-card">
            <div className="section-kicker">{values.togetherSubtitle}</div>
            <h3 style={{ textAlign: values.togetherAlign.titleAlign }}>{values.togetherTitle}</h3>
            {values.togetherParagraphs.map((paragraph, index) => (
              <p style={{ textAlign: values.togetherAlign.bodyAlign }} key={`${paragraph}-${index}`}>
                <FormattedText text={paragraph} />
              </p>
            ))}
          </Card>
        </div>
      </section>

      <section className="mission-section" id={mission.anchor}>
        <div className="container mission-layout">
          <Card className="mission-preface-card" id={mission.preface.anchor}>
            <div className="section-kicker">{mission.preface.subtitle}</div>
            <h3 style={{ textAlign: mission.preface.titleAlign }}>{mission.preface.title}</h3>
            {mission.preface.bodyParagraphs.map((paragraph, index) => (
              <p style={{ textAlign: mission.preface.bodyAlign }} key={`${paragraph}-${index}`}>
                <FormattedText text={paragraph} />
              </p>
            ))}
          </Card>

          <div className="mission-statement">
            <div className="section-kicker">{mission.statement.subtitle}</div>
            <h2 style={{ textAlign: mission.statement.titleAlign }}>{mission.statement.title}</h2>
          </div>

          <div className="mission-explanation-grid">
            <Card className="mission-explanation-card" id={mission.alignment.anchor}>
              <div className="section-kicker">{mission.alignment.subtitle}</div>
              <h3 style={{ textAlign: mission.alignment.titleAlign }}>{mission.alignment.title}</h3>
              {mission.alignment.bodyParagraphs.map((paragraph, index) => (
                <p style={{ textAlign: mission.alignment.bodyAlign }} key={`${paragraph}-${index}`}>
                  <FormattedText text={paragraph} />
                </p>
              ))}
            </Card>
            <Card className="mission-explanation-card" id={mission.application.anchor}>
              <div className="section-kicker">{mission.application.subtitle}</div>
              <h3 style={{ textAlign: mission.application.titleAlign }}>{mission.application.title}</h3>
              {mission.application.bodyParagraphs.map((paragraph, index) => (
                <p style={{ textAlign: mission.application.bodyAlign }} key={`${paragraph}-${index}`}>
                  <FormattedText text={paragraph} />
                </p>
              ))}
            </Card>
          </div>

          <Card className="mission-fit-card" id={mission.fit.anchor}>
            <div>
              <div className="section-kicker">{mission.fit.subtitle}</div>
              <h3 style={{ textAlign: mission.fit.titleAlign }}>{mission.fit.title}</h3>
              {mission.fit.bodyParagraphs.map((paragraph, index) => (
                <p style={{ textAlign: mission.fit.bodyAlign }} key={`${paragraph}-${index}`}>
                  <FormattedText text={paragraph} />
                </p>
              ))}
            </div>
            <div className="mission-fit-grid" aria-label="Interest and strength pattern">
              {mission.fit.cards.map((item) => (
                <div className="mission-fit-item" key={item.title}>
                  <strong>{item.title}</strong>
                  <span><FormattedText text={item.text} /></span>
                </div>
              ))}
            </div>
          </Card>

          <div className="mission-body-copy">
            {mission.statement.bodyParagraphs.map((paragraph, index) => (
              <p style={{ textAlign: mission.statement.bodyAlign }} key={`${paragraph}-${index}`}>
                <FormattedText text={paragraph} />
              </p>
            ))}
          </div>
        </div>
      </section>

      <section id={featuredProjects.anchor}>
        <div className="container">
          <SectionHeader
            kicker={featuredProjects.subtitle}
            title={featuredProjects.title}
            description={featuredProjects.body}
            titleAlign={featuredProjects.titleAlign}
            descriptionAlign={featuredProjects.bodyAlign}
          />
          <div className="grid grid-3">
            {featuredProjects.items.map((project) => (
              <ProjectCard key={project.slug} project={project} />
            ))}
          </div>
          <div className="actions">
            <Button {...ctaTarget(featuredProjects.ctaHref)} variant="primary">
              {featuredProjects.ctaLabel} <ArrowRight size={16} />
            </Button>
          </div>
        </div>
      </section>

      <section id={featuredExperiences.anchor}>
        <div className="container">
          <SectionHeader
            kicker={featuredExperiences.subtitle}
            title={featuredExperiences.title}
            description={featuredExperiences.body}
            titleAlign={featuredExperiences.titleAlign}
            descriptionAlign={featuredExperiences.bodyAlign}
          />
          <div className="grid grid-3">
            {featuredExperiences.items.map((experience) => (
              <ExperienceCard key={experience.slug} experience={experience} />
            ))}
          </div>
          <div className="actions">
            <Button {...ctaTarget(featuredExperiences.ctaHref)} variant="primary">
              {featuredExperiences.ctaLabel} <ArrowRight size={16} />
            </Button>
          </div>
        </div>
      </section>

      <CoreServerMap
        kicker={coreMap.subtitle}
        title={coreMap.title}
        body={coreMap.body}
        selectedKicker={coreMap.selectedKicker}
        centerLabel={coreMap.centerLabel}
        linkLabel={coreMap.linkLabel}
        anchorId={coreMap.anchor}
      />

      <HomeMusicSection
        kicker={music.subtitle}
        title={music.title}
        body={music.body}
        blockedMessage={music.blockedMessage}
        anchorId={music.anchor}
      />

      <PortfolioExplorer
        kicker={explorer.subtitle}
        title={explorer.title}
        body={explorer.body}
        matchmakerKicker={explorer.matchmakerSubtitle}
        matchmakerTitle={explorer.matchmakerTitle}
        matchmakerBody={explorer.matchmakerBody}
        matchmakerHelper={explorer.matchmakerHelper}
        anchorId={explorer.anchor}
        matchmakerAnchorId={explorer.matchmakerAnchor}
      />

      <section className="closing-section" id={closing.anchor}>
        <div className="container">
          <div className="section-kicker">{closing.subtitle}</div>
          <h2 style={{ textAlign: closing.titleAlign }}>{closing.title}</h2>
          {closing.leadParagraphs.map((paragraph, index) => (
            <p style={{ textAlign: closing.bodyAlign }} key={`${paragraph}-${index}`}>
              <FormattedText text={paragraph} />
            </p>
          ))}
          <h2 className="closing-line" style={{ textAlign: closing.bodyAlign }}>
            <FormattedText text={closing.closingLine} />
          </h2>
          <div className="actions centered">
            <Button {...ctaTarget(closing.primaryCtaHref)} variant="primary">
              {closing.primaryCtaLabel}
            </Button>
            <Button
              {...ctaTarget(closing.secondaryCtaHref)}
              download={closing.secondaryCtaHref === media.cv ? "Oktavianus-Samuel-Minarto-CV.pdf" : undefined}
            >
              <Download size={16} /> {closing.secondaryCtaLabel}
            </Button>
            <Button {...ctaTarget(closing.tertiaryCtaHref)}>
              <Mail size={16} /> {closing.tertiaryCtaLabel}
            </Button>
          </div>
        </div>
      </section>

      <PortfolioExplorerModal
        isOpen={isExplorerOpen}
        onClose={() => setIsExplorerOpen(false)}
        kicker={routeModal.subtitle}
        title={routeModal.title}
        body={routeModal.body}
        primaryLinkLabel={routeModal.primaryCtaLabel}
        secondaryLinkLabel={routeModal.secondaryCtaLabel}
      />
    </>
  );
}
