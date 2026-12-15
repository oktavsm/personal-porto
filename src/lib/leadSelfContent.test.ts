import { describe, expect, it } from "vitest";
import { buildLeadSelfContent, LEAD_SELF_CONTEXT } from "./leadSelfContent";
import type { PublicSitePage } from "./publicApi";

describe("buildLeadSelfContent", () => {
  it("provides fallback sections and static context paragraphs", () => {
    const content = buildLeadSelfContent();
    expect(content.contextParagraphs).toEqual(LEAD_SELF_CONTEXT);
    expect(content.intro.published).toBe(true);
    expect(content.evidence.cards.length).toBe(4);
    expect(content.interestStrengthPattern.cards.length).toBe(3);
  });

  it("applies CMS overrides and respects isPublished", () => {
    const page: PublicSitePage = {
      id: "ls1",
      slug: "lead-self",
      title: "Lead Self",
      description: null,
      sections: [
        {
          id: "s1",
          key: "strengths",
          title: "Signature Strengths: Social Intelligence & Perseverance",
          subtitle: null,
          body: "Paragraph one.\n\nParagraph two.\n\nParagraph three.",
          settingsJson: null,
          sortOrder: 4,
          isPublished: true,
          blocks: [],
        },
        {
          id: "s2",
          key: "empathy",
          title: null,
          subtitle: null,
          body: null,
          settingsJson: null,
          sortOrder: 7,
          isPublished: false,
          blocks: [],
        },
      ],
    };

    const content = buildLeadSelfContent(page);
    expect(content.strengths.bodyParagraphs).toHaveLength(3);
    expect(content.empathy.published).toBe(false);
  });
});
