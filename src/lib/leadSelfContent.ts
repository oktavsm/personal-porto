import { useEffect, useMemo, useState } from "react";
import { media } from "../data/media";
import { publicApi, type PublicSitePage } from "./publicApi";
import {
  bodyParagraphs,
  cardBlocks,
  resolveSections,
  sectionAnchor,
  sectionCopy,
  sectionSettings,
  settingImage,
  settingTextAlign,
  type EditableSection,
  type TextAlign,
} from "./siteContent";

export const LEAD_SELF_CONTEXT = [
  "Lead Self is a self-discovery and leadership development phase in the TELADAN program by Tanoto Foundation. It helped me understand myself more deeply before trying to lead others.",
  "The reflections on this page are the foundation behind the way I present my story, core values, mission, and self-symbol across this portfolio.",
] as const;

export const leadSelfImageByKey: Record<string, string> = {
  profile: media.profile,
  coreServer: media.coreServer,
  pldVolunteer: media.pldVolunteer,
};

export const evidenceCardsFallback = [
  {
    title: "Volunteer Typist — PLD UB",
    text: "Social Intelligence and empathy appeared when I helped make lecture information accessible for students with disabilities.",
  },
  {
    title: "Camp Daniel",
    text: "Structure and perseverance appeared when I led a committee by managing timelines, communication, and coordination across divisions.",
  },
  {
    title: "Titipin",
    text: "Usefulness and system thinking appeared when I tried to centralize scattered jastip and preloved activities into a clearer platform.",
  },
  {
    title: "n8n Automation",
    text: "Automation and problem-solving appeared when I built workflows to reduce repetitive checking of academic and personal information.",
  },
];

export const interestStrengthCardsFallback = [
  {
    title: "Analytical core",
    text: "Logical-mathematical strength, problem solving, analytical thinking, competitive programming, and debugging show the way I break problems down.",
  },
  {
    title: "Practical builder",
    text: "Kinesthetic and realistic tendencies show up when I learn by building, testing, implementing, and turning ideas into working tools.",
  },
  {
    title: "People-aware communicator",
    text: "Interpersonal skill appears in teaching, mentoring, volunteering, and explaining technical concepts so they become easier to understand.",
  },
];

function sectionAligns(sections: Map<string, EditableSection>, key: string): { titleAlign: TextAlign; bodyAlign: TextAlign } {
  const settings = sectionSettings(sections, key);
  return {
    titleAlign: settingTextAlign(settings, "titleAlign"),
    bodyAlign: settingTextAlign(settings, "bodyAlign"),
  };
}

export function buildLeadSelfContent(page?: PublicSitePage | null) {
  const sections = resolveSections("lead-self", page);
  const isPublished = (key: string) => sectionCopy(sections, key).isPublished !== false;
  const anchor = (key: string) => sectionAnchor(sections, key);

  const readSection = (key: string) => {
    const sec = sectionCopy(sections, key);
    return {
      anchor: anchor(key),
      published: isPublished(key),
      subtitle: sec.subtitle ?? "",
      title: sec.title ?? "",
      body: sec.body ?? "",
      bodyParagraphs: bodyParagraphs(sec.body),
      ...sectionAligns(sections, key),
    };
  };

  return {
    sections,
    isPublished,
    anchor,
    contextParagraphs: LEAD_SELF_CONTEXT,
    intro: {
      ...readSection("intro"),
      image: settingImage(sectionSettings(sections, "intro"), leadSelfImageByKey, media.profile),
    },
    identity: readSection("identity"),
    colorCode: readSection("color-code"),
    strengths: readSection("strengths"),
    interestStrengthPattern: {
      ...readSection("interest-strength-pattern"),
      cards: cardBlocks(sections, "interest-strength-pattern", interestStrengthCardsFallback),
    },
    selfSymbol: {
      ...readSection("self-symbol"),
      image: settingImage(sectionSettings(sections, "self-symbol"), leadSelfImageByKey, media.coreServer),
    },
    empathy: {
      ...readSection("empathy"),
      image: settingImage(sectionSettings(sections, "empathy"), leadSelfImageByKey, media.pldVolunteer),
    },
    mission: readSection("mission"),
    evidence: {
      ...readSection("evidence"),
      cards: cardBlocks(sections, "evidence", evidenceCardsFallback),
    },
    closing: readSection("closing"),
  };
}

export type LeadSelfContent = ReturnType<typeof buildLeadSelfContent>;

export function useLeadSelfContent() {
  const [leadSelfPage, setLeadSelfPage] = useState<PublicSitePage | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    publicApi
      .page("lead-self")
      .then((response) => {
        if (active) setLeadSelfPage(response.data);
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setLoaded(true);
      });

    return () => {
      active = false;
    };
  }, []);

  const content = useMemo(() => buildLeadSelfContent(leadSelfPage), [leadSelfPage]);
  return { content, loaded };
}
