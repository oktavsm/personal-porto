import type { HomeContent } from "../../../lib/homeContent";
import type { ChapterModule } from "../../engine/types";
import { createH01Hero } from "./H01Hero";
import { createH02Now } from "./H02Now";
import { createH03Pieces } from "./H03Pieces";
import { createH04Route } from "./H04Route";
import { createH05Turning } from "./H05Turning";
import { createH06Many } from "./H06Many";
import { createH07Quiet } from "./H07Quiet";
import { createH08Empathy } from "./H08Empathy";
import { createH09Values } from "./H09Values";
import { createH10Mission } from "./H10Mission";
import { createH11Proof } from "./H11Proof";
import { createH12Map } from "./H12Map";
import { createH13Breathe } from "./H13Breathe";
import { createH14Running } from "./H14Running";

export function buildHomeChapters(content: HomeContent): ChapterModule[] {
  const list: ChapterModule[] = [];

  if (content.hero.published) list.push(createH01Hero(content));
  if (content.whoNow.published) list.push(createH02Now(content));
  if (content.earlyStory.published) list.push(createH03Pieces(content));
  if (content.chosenPath.published || content.ssnRoute.published) list.push(createH04Route(content));
  if (content.turning.published) list.push(createH05Turning(content));
  if (content.rebuilding.published || content.manyThings.published) list.push(createH06Many(content));
  if (content.quietPattern.published || content.identity.published) list.push(createH07Quiet(content));
  if (content.empathy.published) list.push(createH08Empathy(content));
  if (content.values.published) list.push(createH09Values(content));
  if (content.mission.published) list.push(createH10Mission(content));
  if (content.featuredProjects.published || content.featuredExperiences.published) list.push(createH11Proof(content));
  if (content.coreMap.published) list.push(createH12Map(content));
  if (content.music.published) list.push(createH13Breathe(content));
  if (content.closing.published || content.explorer.published) list.push(createH14Running(content));

  return list;
}
