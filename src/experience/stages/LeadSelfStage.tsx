import { useCallback, useMemo } from "react";
import { useLeadSelfContent } from "../../lib/leadSelfContent";
import { buildLeadSelfChapters } from "../chapters/leadSelf/LeadSelfChapters";
import { ChapterStage } from "../engine/ChapterStage";
import type { ScenePresetName } from "../scene/scenePresets";
import { useSceneStore } from "../scene/sceneStore";

export default function LeadSelfStage() {
  const { content } = useLeadSelfContent();
  const chapters = useMemo(() => buildLeadSelfChapters(content), [content]);
  const sceneTo = useSceneStore((s) => s.to);

  const handleSceneChange = useCallback(
    (chapterId: string, step: number, dur: number) => {
      const mod = chapters.find((c) => c.id === chapterId);
      const result = mod?.scene?.(step);
      if (result && "preset" in result && typeof result.preset === "string") {
        sceneTo(result.preset as ScenePresetName, result.overrides, dur);
      }
    },
    [chapters, sceneTo],
  );

  return <ChapterStage modules={chapters} turnAfterId="symbol" onSceneChange={handleSceneChange} />;
}
