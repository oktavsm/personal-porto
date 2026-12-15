import { describe, expect, it } from "vitest";
import { media } from "../data/media";
import { buildHomeContent, resolveCtaHref } from "./homeContent";
import type { PublicSitePage } from "./publicApi";

describe("buildHomeContent", () => {
  it("resolves fallback content when API data is absent", () => {
    const content = buildHomeContent();
    expect(content.hero.published).toBe(true);
    expect(content.hero.titleLines.length).toBeGreaterThan(0);
    expect(content.hero.answerLine).toBe("No, I'm not.");
    expect(content.featuredProjects.items.length).toBe(3);
    expect(content.featuredExperiences.items.length).toBe(3);
    expect(content.closing.secondaryCtaHref).toBe(media.cv);
  });

  it("maps 'resume' CTA target to the CV media asset", () => {
    expect(resolveCtaHref("resume", "/fallback")).toBe(media.cv);
    expect(resolveCtaHref("", "/projects")).toBe("/projects");
  });

  it("applies CMS section overrides and respects unpublished flags", () => {
    const page: PublicSitePage = {
      id: "p1",
      slug: "home",
      title: "Home",
      description: null,
      sections: [
        {
          id: "s1",
          key: "hero",
          title: "Custom Title\nCustom Answer",
          subtitle: "Custom Subtitle",
          body: "First paragraph\n\nSecond tagline",
          settingsJson: { primaryCtaLabel: "Start Here", primaryCtaHref: "/projects" },
          sortOrder: 1,
          isPublished: true,
          blocks: [],
        },
        {
          id: "s2",
          key: "music",
          title: "Hidden Music",
          subtitle: null,
          body: null,
          settingsJson: null,
          sortOrder: 2,
          isPublished: false,
          blocks: [],
        },
      ],
    };

    const content = buildHomeContent({ page });
    expect(content.hero.titleLines).toEqual(["Custom Title"]);
    expect(content.hero.answerLine).toBe("Custom Answer");
    expect(content.hero.primaryCtaLabel).toBe("Start Here");
    expect(content.hero.primaryCtaHref).toBe("/projects");
    expect(content.music.published).toBe(false);
  });
});
