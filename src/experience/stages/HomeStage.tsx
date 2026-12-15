import { useCallback, useMemo } from "react";
import { useHomeContent } from "../../lib/homeContent";
import { buildHomeChapters } from "../chapters/home";
import { ChapterStage } from "../engine/ChapterStage";
import type { ScenePresetName } from "../scene/scenePresets";
import { useSceneStore } from "../scene/sceneStore";

export default function HomeStage() {
  const { content } = useHomeContent();
  const chapters = useMemo(() => buildHomeChapters(content), [content]);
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

  return <ChapterStage modules={chapters} turnAfterId="turning" onSceneChange={handleSceneChange} />;
}
