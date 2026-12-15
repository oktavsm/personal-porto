import { useEffect, useMemo, useState } from "react";
import { experiences, featuredExperiences, type Experience } from "../data/experiences";
import { media } from "../data/media";
import { featuredProjects, projects, type Project } from "../data/projects";
import { publicApi, type PublicExperience, type PublicProject, type PublicSitePage } from "./publicApi";
import {
  bodyParagraphs,
  cardBlocks,
  resolveSections,
  sectionAnchor,
  sectionCopy,
  sectionSettings,
  settingImage,
  settingString,
  settingTextAlign,
  type CardBlock,
  type EditableSection,
  type TextAlign,
} from "./siteContent";

export const earlyCards = [
  { title: "Silat", imageKey: "earlySilat", image: media.earlySilat, text: "Discipline, physical control, consistency, and courage to train through repetition." },
  { title: "PMR & Jumbara", imageKey: "earlyPmr", image: media.earlyPmr, text: "Care, independence, service, and perspective beyond my daily environment." },
  { title: "Pramuka / OSIS", imageKey: "earlyPramuka", image: media.earlyPramuka, text: "Responsibility, teamwork, and early experience in leading and organizing people." },
  { title: "Competitions", imageKey: "highSchoolWinner", image: media.highSchoolWinner, text: "Focus, growth, and courage to test myself through challenges." },
];

export const cardImageByKey: Record<string, string> = {
  earlySilat: media.earlySilat,
  earlyPmr: media.earlyPmr,
  earlyPmr1: media.earlyPmr,
  earlyPramuka: media.earlyPramuka,
  highSchoolWinner: media.highSchoolWinner,
  ssnStudy: media.ssnStudy,
  ssnAfterAcademic: media.ssnAfterAcademic,
  ssnHealth: media.ssnHealth,
  firstUbMaba: media.firstUbMaba,
  firstUbFilkom: media.firstUbFilkom,
  firstUbKelasPertama: media.firstUbKelasPertama,
  firstUbBelajarBareng: media.firstUbBelajarBareng,
  firstUbCatatanUtbk1: media.firstUbCatatanUtbk1,
  firstUbRajaBrawijaya: media.firstUbRajaBrawijaya,
};

export const cmsImageByKey: Record<string, string> = {
  ...cardImageByKey,
  profile: media.profile,
  pldVolunteer: media.pldVolunteer,
  tanoto: media.tanoto,
  speakerTeladan: media.speakerTeladan,
  campDanielWide: media.campDanielWide,
  highSchoolCertificate: media.highSchoolCertificate,
};

export const selectionCards = [
  { title: "SKD Preparation", imageKey: "ssnStudy", image: media.ssnStudy, text: "Learning discipline, consistency, and test strategy." },
  { title: "Academic Test", imageKey: "ssnAfterAcademic", image: media.ssnAfterAcademic, text: "Facing mathematics and English as the next gate." },
  { title: "Health Selection", imageKey: "ssnHealth", image: media.ssnHealth, text: "The stage where the route finally changed." },
];

export const valuesFallback = [
  {
    title: "Stability",
    text: "I try to stay steady before making decisions. Calmness is the space I create before choosing a response.",
  },
  {
    title: "Structure",
    text: "I naturally look for patterns, flows, and missing connections in scattered things.",
  },
  {
    title: "Usefulness",
    text: "I want what I build to reduce friction, solve a real need, or help someone move easier.",
  },
  {
    title: "Empathy",
    text: "Good systems should consider the people who use them, including needs that are not visible at first.",
  },
];

export const missionFitCards = [
  {
    title: "Investigative + Logical",
    text: "I like finding how a problem works, tracing the root cause, and breaking unclear things into smaller logical parts.",
  },
  {
    title: "Conventional + Structured",
    text: "I feel comfortable with flow, documentation, planning, and making a messy process easier to follow.",
  },
  {
    title: "Realistic + Interpersonal",
    text: "I enjoy hands-on implementation, but I also care whether the result can be understood and used by real people.",
  },
];

export const heroHighlightCards = [
  { title: "Informatics Engineering", text: "Universitas Brawijaya" },
  { title: "TELADAN Scholar", text: "Leadership development program by Tanoto Foundation" },
  { title: "System Builder", text: "Android · Automation · AI · Network Systems" },
  { title: "Self-Symbol", text: "Core Server" },
];

export const whoNowCards = [
  { title: "Informatics Engineering", text: "Universitas Brawijaya" },
  { title: "TELADAN Scholar", text: "Tanoto Foundation" },
  { title: "Current Focus", text: "Android · Automation · AI · Network" },
  { title: "Mission", text: "Build useful systems from scattered problems" },
];

export const empathyHighlightCards = [
  { title: "Empathy", text: "Noticing the people behind the system." },
  { title: "Accessibility", text: "Making information reachable for different needs." },
  { title: "Usefulness", text: "Building things that help in real situations." },
  { title: "Social Intelligence", text: "Reading context, needs, and tension with care." },
];

export const routeTimelineCards = [
  { title: "Poltek SSN preparation", text: "A route I prepared for seriously." },
  { title: "Health selection", text: "The stage where the route changed." },
  { title: "UTBK pivot", text: "A short, intense period of rebuilding direction." },
  { title: "Informatics UB", text: "A conscious choice to keep the mission alive." },
];

export const chosenPathImages = [
  { title: "High school technology competition", text: "IT knowledge competition moment.", imageKey: "highSchoolWinner", image: media.highSchoolWinner },
  { title: "OSN certificate", text: "Informatics Olympiad certificate.", imageKey: "highSchoolCertificate", image: media.highSchoolCertificate },
];

export const manyThingsImages = [
  { title: "TELADAN scholarship moment", text: "A scholarship and growth moment.", imageKey: "tanoto", image: media.tanoto },
  { title: "Speaking and mentoring moment", text: "A moment of speaking and sharing.", imageKey: "speakerTeladan", image: media.speakerTeladan },
  { title: "Camp Daniel leadership moment", text: "A leadership and community moment.", imageKey: "campDanielWide", image: media.campDanielWide },
];

export function mapPublicProject(project: PublicProject, staticProject?: Project): Project {
  return {
    slug: project.slug,
    title: project.title,
    ecosystem: project.ecosystem ?? undefined,
    category: project.category as Project["category"],
    priority: project.priority as Project["priority"],
    summary: project.summary,
    problem: project.problem,
    solution: project.solution,
    role: project.roles,
    status: project.status as Project["status"],
    techStack: project.techStack,
    links: {
      demo: project.links?.demo,
      github: project.links?.github,
      download: project.links?.download,
    },
    images:
      Array.isArray(project.images) && project.images.length > 0
        ? project.images
        : staticProject?.images ?? [],
    learnings: Array.isArray(project.learnings) ? project.learnings : staticProject?.learnings ?? [],
  };
}

export function mapPublicExperience(experience: PublicExperience, staticExperience?: Experience): Experience {
  return {
    slug: experience.slug,
    title: experience.title,
    organization: experience.organization,
    period: experience.period,
    category: experience.category as Experience["category"],
    summary: experience.summary,
    responsibilities: experience.responsibilities,
    impact: experience.impact,
    reflection: experience.reflection,
    values: experience.values,
    image: experience.images[0] ?? staticExperience?.image,
  };
}

export function resolveCtaHref(value: string, fallback: string): string {
  const href = value || fallback;
  return href === "resume" ? media.cv : href;
}

export function ctaTarget(href: string) {
  return href.startsWith("/") ? { to: href } : { href };
}

function sectionAligns(sections: Map<string, EditableSection>, key: string): { titleAlign: TextAlign; bodyAlign: TextAlign } {
  const settings = sectionSettings(sections, key);
  return {
    titleAlign: settingTextAlign(settings, "titleAlign"),
    bodyAlign: settingTextAlign(settings, "bodyAlign"),
  };
}

export type HomeContentInput = {
  page?: PublicSitePage | null;
  projects?: PublicProject[] | null;
  experiences?: PublicExperience[] | null;
};

export function buildHomeContent({ page = null, projects: apiProjects = null, experiences: apiExperiences = null }: HomeContentInput = {}) {
  const sections = resolveSections("home", page);
  const staticProjectBySlug = new Map(projects.map((project) => [project.slug, project]));
  const staticExperienceBySlug = new Map(experiences.map((experience) => [experience.slug, experience]));

  const isPublished = (key: string) => sectionCopy(sections, key).isPublished !== false;
  const anchor = (key: string) => sectionAnchor(sections, key);

  const heroSec = sectionCopy(sections, "hero");
  const heroSettings = sectionSettings(sections, "hero");
  const heroTitleAll = (heroSec.title ?? "").split("\n").filter(Boolean);
  const heroBodyAll = bodyParagraphs(heroSec.body);

  const whoNowSec = sectionCopy(sections, "who-i-am-now");
  const whoNowSettings = sectionSettings(sections, "who-i-am-now");

  const earlySec = sectionCopy(sections, "early-story");
  const chosenSec = sectionCopy(sections, "chosen-path");
  const chosenParagraphs = bodyParagraphs(chosenSec.body);

  const ssnRouteSec = sectionCopy(sections, "ssn-route");
  const ssnRouteNoteSec = sectionCopy(sections, "ssn-route-note");

  const turningSec = sectionCopy(sections, "route-turning-point");
  const turningSettings = sectionSettings(sections, "route-turning-point");
  const turningBlocks = cardBlocks(sections, "route-turning-point", routeTimelineCards).map((card) => ({
    ...card,
    imageUrl: card.imageUrl ?? (card.imageKey ? cmsImageByKey[card.imageKey] : undefined),
  }));

  const rebuildingSec = sectionCopy(sections, "rebuilding-direction");
  const manySec = sectionCopy(sections, "many-things");
  const quietSec = sectionCopy(sections, "quiet-pattern");
  const identitySec = sectionCopy(sections, "identity");
  const empathySec = sectionCopy(sections, "empathy");
  const empathySettings = sectionSettings(sections, "empathy");
  const valuesSec = sectionCopy(sections, "values");
  const valuesTogetherSec = sectionCopy(sections, "values-together");

  const missionPrefaceSec = sectionCopy(sections, "mission-preface");
  const missionSec = sectionCopy(sections, "mission");
  const missionAlignmentSec = sectionCopy(sections, "mission-alignment");
  const missionFitSec = sectionCopy(sections, "mission-fit");
  const missionApplicationSec = sectionCopy(sections, "mission-application");

  const featuredProjectsSec = sectionCopy(sections, "featured-projects");
  const featuredProjectsSettings = sectionSettings(sections, "featured-projects");
  const featuredExperiencesSec = sectionCopy(sections, "featured-experiences");
  const featuredExperiencesSettings = sectionSettings(sections, "featured-experiences");

  const coreMapSec = sectionCopy(sections, "core-server-map");
  const coreMapSettings = sectionSettings(sections, "core-server-map");

  const musicSec = sectionCopy(sections, "music");
  const musicSettings = sectionSettings(sections, "music");

  const explorerSec = sectionCopy(sections, "explorer");
  const matchmakerSec = sectionCopy(sections, "project-matchmaker");
  const matchmakerParagraphs = bodyParagraphs(matchmakerSec.body);

  const routeModalSec = sectionCopy(sections, "route-modal");
  const routeModalSettings = sectionSettings(sections, "route-modal");

  const closingSec = sectionCopy(sections, "closing");
  const closingSettings = sectionSettings(sections, "closing");
  const closingParagraphs = bodyParagraphs(closingSec.body);

  const mappedAllProjects =
    apiProjects && apiProjects.length > 0
      ? apiProjects.map((project) => mapPublicProject(project, staticProjectBySlug.get(project.slug)))
      : projects;

  const homeProjects =
    apiProjects && apiProjects.length > 0
      ? apiProjects
          .filter((project) => project.isFeatured)
          .map((project) => mapPublicProject(project, staticProjectBySlug.get(project.slug)))
          .slice(0, 3)
      : featuredProjects.slice(0, 3);

  const homeExperiences =
    apiExperiences && apiExperiences.length > 0
      ? apiExperiences
          .filter((experience) => experience.isFeatured)
          .map((experience) => mapPublicExperience(experience, staticExperienceBySlug.get(experience.slug)))
          .slice(0, 3)
      : featuredExperiences.slice(0, 3);

  return {
    sections,
    isPublished,
    anchor,
    allProjects: mappedAllProjects,
    hero: {
      anchor: anchor("hero"),
      published: isPublished("hero"),
      titleRaw: heroSec.title ?? "",
      titleLines: heroTitleAll.length > 1 ? heroTitleAll.slice(0, -1) : [],
      answerLine: heroTitleAll.at(-1) ?? "",
      subtitle: heroSec.subtitle ?? "",
      bodyRaw: heroSec.body ?? "",
      bodyParagraphs: heroBodyAll,
      leadParagraphs: heroBodyAll.length > 1 ? heroBodyAll.slice(0, -1) : heroBodyAll,
      tagline: heroBodyAll.at(-1) ?? "I let things flow, but I stand my ground.",
      premise: settingString(
        heroSettings,
        "premise",
        "Those roles mattered, but they are not the whole story. This portfolio is about the pattern behind them: how I think, respond, build, and grow through real problems.",
      ),
      profileImage: settingImage(heroSettings, cmsImageByKey, media.profile),
      profileName: settingString(heroSettings, "profileName", "Oktavianus Samuel Minarto"),
      profileHeadline: settingString(heroSettings, "profileHeadline", "A steady mind who builds systems that help"),
      profileMeta: settingString(heroSettings, "profileMeta", "Informatics Engineering · Universitas Brawijaya"),
      profileTags: settingString(heroSettings, "profileTags", "TELADAN Scholar · Android · Automation · Network"),
      symbolTitle: settingString(heroSettings, "symbolTitle", "Self-symbol · Core Server"),
      symbolBody: settingString(heroSettings, "symbolBody", "A visual metaphor for how I try to keep systems clear, connected, and useful."),
      primaryCtaLabel: settingString(heroSettings, "primaryCtaLabel", "Explore My Story"),
      primaryCtaHref: resolveCtaHref(settingString(heroSettings, "primaryCtaHref"), "/#story"),
      identityCtaLabel: settingString(heroSettings, "identityCtaLabel", "Who Am I?"),
      identityCtaHref: resolveCtaHref(settingString(heroSettings, "identityCtaHref"), "/#who-i-am-now"),
      secondaryCtaLabel: settingString(heroSettings, "secondaryCtaLabel", "View Projects"),
      secondaryCtaHref: resolveCtaHref(settingString(heroSettings, "secondaryCtaHref"), "/projects"),
      tertiaryCtaLabel: settingString(heroSettings, "tertiaryCtaLabel", "Choose Route"),
      highlights: cardBlocks(sections, "hero", heroHighlightCards),
    },
    whoNow: {
      anchor: anchor("who-i-am-now"),
      published: isPublished("who-i-am-now"),
      subtitle: whoNowSec.subtitle ?? "",
      title: whoNowSec.title ?? "",
      bodyParagraphs: bodyParagraphs(whoNowSec.body),
      image: settingImage(whoNowSettings, cmsImageByKey, media.profile),
      highlights: cardBlocks(sections, "who-i-am-now", whoNowCards),
      primaryCtaLabel: settingString(whoNowSettings, "primaryCtaLabel", "Explore Core Values"),
      primaryCtaHref: resolveCtaHref(settingString(whoNowSettings, "primaryCtaHref"), "/#core-values"),
      secondaryCtaLabel: settingString(whoNowSettings, "secondaryCtaLabel", "View Projects"),
      secondaryCtaHref: resolveCtaHref(settingString(whoNowSettings, "secondaryCtaHref"), "/projects"),
      tertiaryCtaLabel: settingString(whoNowSettings, "tertiaryCtaLabel", "Open Resume"),
      tertiaryCtaHref: resolveCtaHref(settingString(whoNowSettings, "tertiaryCtaHref"), "/resume"),
      ...sectionAligns(sections, "who-i-am-now"),
    },
    earlyStory: {
      anchor: anchor("early-story"),
      published: isPublished("early-story"),
      subtitle: earlySec.subtitle ?? "",
      title: earlySec.title ?? "",
      body: earlySec.body ?? "",
      bodyParagraphs: bodyParagraphs(earlySec.body),
      cards: cardBlocks(sections, "early-story", earlyCards).map((card, index) => ({
        ...card,
        image: card.imageUrl ?? (card.imageKey ? cardImageByKey[card.imageKey] ?? earlyCards[index]?.image ?? media.profile : earlyCards[index]?.image ?? media.profile),
      })),
      ...sectionAligns(sections, "early-story"),
    },
    chosenPath: {
      anchor: anchor("chosen-path"),
      published: isPublished("chosen-path"),
      subtitle: chosenSec.subtitle ?? "",
      title: chosenSec.title ?? "",
      bodyParagraphs: chosenParagraphs,
      leadParagraphs: chosenParagraphs.length > 1 ? chosenParagraphs.slice(0, -1) : chosenParagraphs,
      highlightLine: chosenParagraphs.at(-1) ?? "",
      images: cardBlocks(sections, "chosen-path", chosenPathImages).map((card, index) => ({
        ...card,
        image: card.imageUrl ?? (card.imageKey ? cardImageByKey[card.imageKey] ?? chosenPathImages[index]?.image ?? media.highSchoolWinner : chosenPathImages[index]?.image ?? media.highSchoolWinner),
      })),
      ...sectionAligns(sections, "chosen-path"),
    },
    ssnRoute: {
      anchor: anchor("ssn-route"),
      published: isPublished("ssn-route"),
      subtitle: ssnRouteSec.subtitle ?? "",
      title: ssnRouteSec.title ?? "",
      body: ssnRouteSec.body ?? "",
      bodyParagraphs: bodyParagraphs(ssnRouteSec.body),
      cards: cardBlocks(sections, "ssn-route", selectionCards).map((card, index) => ({
        ...card,
        image: card.imageUrl ?? (card.imageKey ? cardImageByKey[card.imageKey] ?? selectionCards[index]?.image ?? media.ssnStudy : selectionCards[index]?.image ?? media.ssnStudy),
      })),
      notePublished: isPublished("ssn-route-note"),
      noteSubtitle: ssnRouteNoteSec.subtitle ?? "",
      noteTitle: ssnRouteNoteSec.title ?? "",
      noteParagraphs: bodyParagraphs(ssnRouteNoteSec.body),
      ...sectionAligns(sections, "ssn-route"),
    },
    turning: {
      anchor: anchor("route-turning-point"),
      published: isPublished("route-turning-point"),
      subtitle: turningSec.subtitle,
      title: turningSec.title,
      body: turningSec.body,
      bodyParagraphs: bodyParagraphs(turningSec.body),
      highlightEnabled: settingString(turningSettings, "highlightEnabled", "true") !== "false",
      highlightText: settingString(turningSettings, "highlightText", "The route changed.\nThe direction stayed."),
      timelineEnabled: settingString(turningSettings, "timelineEnabled", "true") !== "false",
      pivotTitle: settingString(turningSettings, "pivotTitle", "So I rebuilt the route."),
      pivotBody: settingString(turningSettings, "pivotBody"),
      mediaEnabled: settingString(turningSettings, "mediaEnabled", "true") !== "false",
      mediaLayout: settingString(turningSettings, "mediaLayout", "carousel") as "none" | "grid" | "carousel",
      mediaTitle: settingString(turningSettings, "mediaTitle", "The route I continued through"),
      mediaDescription: settingString(turningSettings, "mediaDescription", "Small moments from the beginning of my new route at Universitas Brawijaya."),
      ctaLabel: settingString(turningSettings, "ctaLabel", "Continue the story"),
      ctaHref: resolveCtaHref(settingString(turningSettings, "ctaHref"), "/#rebuilding-direction"),
      timelineItems: turningBlocks.filter((card) => !card.imageUrl),
      mediaItems: turningBlocks.filter((card) => card.imageUrl),
      ...sectionAligns(sections, "route-turning-point"),
    },
    rebuilding: {
      anchor: anchor("rebuilding-direction"),
      published: isPublished("rebuilding-direction"),
      subtitle: rebuildingSec.subtitle ?? "",
      title: rebuildingSec.title ?? "",
      bodyParagraphs: bodyParagraphs(rebuildingSec.body),
      image: settingImage(sectionSettings(sections, "rebuilding-direction"), cmsImageByKey, media.tanoto),
      ...sectionAligns(sections, "rebuilding-direction"),
    },
    manyThings: {
      anchor: anchor("many-things"),
      published: isPublished("many-things"),
      subtitle: manySec.subtitle ?? "",
      title: manySec.title ?? "",
      bodyParagraphs: bodyParagraphs(manySec.body),
      images: cardBlocks(sections, "many-things", manyThingsImages).map((card, index) => ({
        ...card,
        image: card.imageUrl ?? (card.imageKey ? cardImageByKey[card.imageKey] ?? manyThingsImages[index]?.image ?? media.tanoto : manyThingsImages[index]?.image ?? media.tanoto),
      })),
      ...sectionAligns(sections, "many-things"),
    },
    quietPattern: {
      anchor: anchor("quiet-pattern"),
      published: isPublished("quiet-pattern"),
      bodyParagraphs: bodyParagraphs(quietSec.body),
      ...sectionAligns(sections, "quiet-pattern"),
    },
    identity: {
      anchor: anchor("identity"),
      published: isPublished("identity"),
      subtitle: identitySec.subtitle ?? "",
      title: identitySec.title ?? "",
      bodyParagraphs: bodyParagraphs(identitySec.body),
      ...sectionAligns(sections, "identity"),
    },
    empathy: {
      anchor: anchor("empathy"),
      published: isPublished("empathy"),
      subtitle: empathySec.subtitle ?? "",
      title: empathySec.title ?? "",
      bodyParagraphs: bodyParagraphs(empathySec.body),
      image: settingImage(empathySettings, cmsImageByKey, media.pldVolunteer),
      keywords: cardBlocks(sections, "empathy", empathyHighlightCards),
      ...sectionAligns(sections, "empathy"),
    },
    values: {
      anchor: anchor("values"),
      published: isPublished("values"),
      subtitle: valuesSec.subtitle ?? "",
      title: valuesSec.title ?? "",
      body: valuesSec.body ?? "",
      bodyParagraphs: bodyParagraphs(valuesSec.body),
      cards: cardBlocks(sections, "values", valuesFallback),
      togetherPublished: isPublished("values-together"),
      togetherSubtitle: valuesTogetherSec.subtitle ?? "",
      togetherTitle: valuesTogetherSec.title ?? "",
      togetherParagraphs: bodyParagraphs(valuesTogetherSec.body),
      togetherAlign: sectionAligns(sections, "values-together"),
      ...sectionAligns(sections, "values"),
    },
    mission: {
      anchor: anchor("mission"),
      published: isPublished("mission"),
      preface: {
        anchor: anchor("mission-preface"),
        published: isPublished("mission-preface"),
        subtitle: missionPrefaceSec.subtitle ?? "",
        title: missionPrefaceSec.title ?? "",
        bodyParagraphs: bodyParagraphs(missionPrefaceSec.body),
        ...sectionAligns(sections, "mission-preface"),
      },
      statement: {
        subtitle: missionSec.subtitle ?? "",
        title: missionSec.title ?? "",
        bodyParagraphs: bodyParagraphs(missionSec.body),
        ...sectionAligns(sections, "mission"),
      },
      alignment: {
        anchor: anchor("mission-alignment"),
        published: isPublished("mission-alignment"),
        subtitle: missionAlignmentSec.subtitle ?? "",
        title: missionAlignmentSec.title ?? "",
        bodyParagraphs: bodyParagraphs(missionAlignmentSec.body),
        ...sectionAligns(sections, "mission-alignment"),
      },
      fit: {
        anchor: anchor("mission-fit"),
        published: isPublished("mission-fit"),
        subtitle: missionFitSec.subtitle ?? "",
        title: missionFitSec.title ?? "",
        bodyParagraphs: bodyParagraphs(missionFitSec.body),
        cards: cardBlocks(sections, "mission-fit", missionFitCards),
        ...sectionAligns(sections, "mission-fit"),
      },
      application: {
        anchor: anchor("mission-application"),
        published: isPublished("mission-application"),
        subtitle: missionApplicationSec.subtitle ?? "",
        title: missionApplicationSec.title ?? "",
        bodyParagraphs: bodyParagraphs(missionApplicationSec.body),
        ...sectionAligns(sections, "mission-application"),
      },
    },
    featuredProjects: {
      anchor: anchor("featured-projects"),
      published: isPublished("featured-projects"),
      subtitle: featuredProjectsSec.subtitle ?? "",
      title: featuredProjectsSec.title ?? "",
      body: featuredProjectsSec.body ?? "",
      ctaLabel: settingString(featuredProjectsSettings, "ctaLabel", "Explore My Projects"),
      ctaHref: resolveCtaHref(settingString(featuredProjectsSettings, "ctaHref"), "/projects"),
      items: homeProjects,
      ...sectionAligns(sections, "featured-projects"),
    },
    featuredExperiences: {
      anchor: anchor("featured-experiences"),
      published: isPublished("featured-experiences"),
      subtitle: featuredExperiencesSec.subtitle ?? "",
      title: featuredExperiencesSec.title ?? "",
      body: featuredExperiencesSec.body ?? "",
      ctaLabel: settingString(featuredExperiencesSettings, "ctaLabel", "See My Experiences"),
      ctaHref: resolveCtaHref(settingString(featuredExperiencesSettings, "ctaHref"), "/experiences"),
      items: homeExperiences,
      ...sectionAligns(sections, "featured-experiences"),
    },
    coreMap: {
      anchor: anchor("core-server-map"),
      published: isPublished("core-server-map"),
      subtitle: coreMapSec.subtitle,
      title: coreMapSec.title,
      body: coreMapSec.body,
      selectedKicker: settingString(coreMapSettings, "selectedKicker", "Selected node"),
      centerLabel: settingString(coreMapSettings, "centerLabel", "Core Server"),
      linkLabel: settingString(coreMapSettings, "linkLabel", "Open related page"),
    },
    music: {
      anchor: anchor("music"),
      published: isPublished("music"),
      subtitle: musicSec.subtitle,
      title: musicSec.title,
      body: musicSec.body,
      blockedMessage: settingString(musicSettings, "blockedMessage", "Autoplay was blocked by the browser. Press play to start the soundtrack."),
    },
    explorer: {
      anchor: anchor("explorer"),
      published: isPublished("explorer"),
      subtitle: explorerSec.subtitle,
      title: explorerSec.title,
      body: explorerSec.body,
      matchmakerAnchor: anchor("project-matchmaker"),
      matchmakerPublished: isPublished("project-matchmaker"),
      matchmakerSubtitle: matchmakerSec.subtitle,
      matchmakerTitle: matchmakerSec.title,
      matchmakerBody: matchmakerParagraphs[0],
      matchmakerHelper: matchmakerParagraphs[1],
    },
    routeModal: {
      subtitle: routeModalSec.subtitle,
      title: routeModalSec.title,
      body: routeModalSec.body,
      primaryCtaLabel: settingString(routeModalSettings, "primaryCtaLabel", "Continue the story"),
      secondaryCtaLabel: settingString(routeModalSettings, "secondaryCtaLabel", "See full explorer later"),
    },
    closing: {
      anchor: anchor("closing"),
      published: isPublished("closing"),
      subtitle: closingSec.subtitle ?? "",
      title: closingSec.title ?? "",
      bodyParagraphs: closingParagraphs,
      leadParagraphs: closingParagraphs.length > 1 ? closingParagraphs.slice(0, -1) : [],
      closingLine: closingParagraphs.at(-1) ?? "",
      primaryCtaLabel: settingString(closingSettings, "primaryCtaLabel", "View Projects"),
      primaryCtaHref: resolveCtaHref(settingString(closingSettings, "primaryCtaHref"), "/projects"),
      secondaryCtaLabel: settingString(closingSettings, "secondaryCtaLabel", "Download Resume"),
      secondaryCtaHref: resolveCtaHref(settingString(closingSettings, "secondaryCtaHref"), "resume"),
      tertiaryCtaLabel: settingString(closingSettings, "tertiaryCtaLabel", "Contact Me"),
      tertiaryCtaHref: resolveCtaHref(settingString(closingSettings, "tertiaryCtaHref"), "/contact"),
      ...sectionAligns(sections, "closing"),
    },
  };
}

export type HomeContent = ReturnType<typeof buildHomeContent>;

export function useHomeContent() {
  const [apiProjects, setApiProjects] = useState<PublicProject[] | null>(null);
  const [apiExperiences, setApiExperiences] = useState<PublicExperience[] | null>(null);
  const [homePage, setHomePage] = useState<PublicSitePage | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;

    Promise.allSettled([
      publicApi.projects().then((response) => {
        if (active && response.data.length > 0) setApiProjects(response.data);
      }),
      publicApi.experiences().then((response) => {
        if (active && response.data.length > 0) setApiExperiences(response.data);
      }),
      publicApi.page("home").then((response) => {
        if (active) setHomePage(response.data);
      }),
    ]).finally(() => {
      if (active) setLoaded(true);
    });

    return () => {
      active = false;
    };
  }, []);

  const content = useMemo(
    () => buildHomeContent({ page: homePage, projects: apiProjects, experiences: apiExperiences }),
    [homePage, apiProjects, apiExperiences],
  );

  return { content, loaded };
}

export type { CardBlock };
