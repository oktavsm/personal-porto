import { useMemo } from "react";
import { ChapterStage } from "../experience/engine/ChapterStage";
import type { ChapterModule, ChapterRenderProps } from "../experience/engine/types";

function PlaceholderChapter({
  title,
  step,
  steps,
  tall,
}: ChapterRenderProps & { title: string; steps: number; tall?: boolean }) {
  return (
    <div style={{ maxWidth: "42rem" }}>
      <p style={{ fontSize: "var(--t-label)", letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--text-muted)", margin: "0 0 12px" }}>
        Step {step + 1} of {steps}
      </p>
      <h2 tabIndex={-1} style={{ fontFamily: "var(--f-display)", fontSize: "var(--t-title)", margin: "0 0 16px" }}>
        {title}
      </h2>
      <p data-in style={{ color: "var(--text-muted)", margin: 0 }}>
        Testing discrete chapter transitions, keyboard navigation, trackpad inertia lock, and document mode fallback.
      </p>
      {tall ? (
        <div style={{ height: "140vh", marginTop: "32px", borderTop: "1px solid var(--line)", paddingTop: "24px", color: "var(--text-muted)" }}>
          Tall scrollable chapter content to verify edge handoff on small viewports.
        </div>
      ) : null}
    </div>
  );
}

export default function XpStageSandbox() {
  const modules = useMemo<ChapterModule[]>(
    () => [
      {
        id: "intro",
        label: "Intro",
        act: "Now",
        surface: "ink",
        steps: 1,
        transition: "sheet-lift",
        Component: (props) => <PlaceholderChapter {...props} title="Chapter One · Sheet Lift" steps={1} />,
      },
      {
        id: "turning",
        label: "The route changed",
        act: "Turning point",
        surface: "graphite",
        steps: 3,
        transition: "iris-reveal",
        Component: (props) => <PlaceholderChapter {...props} title="Chapter Two · Iris Reveal" steps={3} />,
      },
      {
        id: "tall-chapter",
        label: "Long reflection",
        act: "Becoming",
        surface: "ink",
        steps: 1,
        transition: "split-curtain",
        Component: (props) => <PlaceholderChapter {...props} title="Chapter Three · Tall Handoff" steps={1} tall />,
      },
      {
        id: "closing",
        label: "Still running",
        act: "Your turn",
        surface: "graphite",
        steps: 1,
        transition: "depth-zoom",
        Component: (props) => <PlaceholderChapter {...props} title="Chapter Four · Depth Zoom" steps={1} />,
      },
    ],
    [],
  );

  return <ChapterStage modules={modules} turnAfterId="turning" />;
}
