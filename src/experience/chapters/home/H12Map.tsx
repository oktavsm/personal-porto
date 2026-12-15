import { useEffect } from "react";
import { FormattedText } from "../../../components/FormattedText";
import { coreServerNodes as fallbackNodes, type CoreServerNode } from "../../../data/coreServerNodes";
import type { HomeContent } from "../../../lib/homeContent";
import { publicApi } from "../../../lib/publicApi";
import type { ChapterModule, ChapterRenderProps } from "../../engine/types";
import { useSceneStore } from "../../scene/sceneStore";
import { ActionButton } from "../../ui/ActionButton";
import { KineticHeading } from "../../ui/KineticHeading";
import { SpotlightCard } from "../../ui/SpotlightCard";
import styles from "./chapters.module.css";

function H12Map({ content, active }: { content: HomeContent } & ChapterRenderProps) {
  const { coreMap } = content;
  const nodes = useSceneStore((s) => s.nodes);
  const selectedNodeId = useSceneStore((s) => s.selectedNodeId);
  const hoveredNodeId = useSceneStore((s) => s.hoveredNodeId);
  const setNodes = useSceneStore((s) => s.setNodes);
  const setSelectedNodeId = useSceneStore((s) => s.setSelectedNodeId);
  const setHoveredNodeId = useSceneStore((s) => s.setHoveredNodeId);

  useEffect(() => {
    if (nodes.length === 0) {
      setNodes(fallbackNodes);
    }

    let mounted = true;
    publicApi
      .coreNodes()
      .then((res) => {
        if (!mounted || res.data.length === 0) return;
        const mapped: CoreServerNode[] = res.data.map((n) => ({
          id: n.id,
          label: n.label,
          description: n.description,
          href: n.href,
          position: { x: n.positionX, y: n.positionY },
        }));
        setNodes(mapped);
      })
      .catch(() => undefined);

    return () => {
      mounted = false;
    };
  }, [nodes.length, setNodes]);

  const activeList = nodes.length > 0 ? nodes : fallbackNodes;
  const selectedNode = activeList.find((n) => n.id === selectedNodeId) ?? activeList[0];

  return (
    <div className={styles.wrap}>
      <div className={styles.split}>
        <div>
          <p className={styles.eyebrow} data-in>
            <span className={styles.rule} />
            <span>{coreMap.subtitle}</span>
          </p>
          <KineticHeading
            as="h2"
            text={coreMap.title ?? "Core Server as a living map."}
            active={active}
            className={styles.title}
            tabIndex={-1}
          />
          {coreMap.body ? (
            <p className={styles.lede} data-in>
              <FormattedText text={coreMap.body} />
            </p>
          ) : null}

          <div className={styles.nodeList} data-in>
            {activeList.map((node) => {
              const isSelected = selectedNode.id === node.id;
              const isHovered = hoveredNodeId === node.id;
              return (
                <button
                  key={node.id}
                  type="button"
                  className={[styles.nodeBtn, isSelected ? styles.nodeBtnActive : ""].filter(Boolean).join(" ")}
                  style={isHovered && !isSelected ? { borderColor: "var(--signal)", color: "var(--text)" } : undefined}
                  aria-pressed={isSelected}
                  data-cursor="Select"
                  onClick={() => setSelectedNodeId(node.id)}
                  onMouseEnter={() => setHoveredNodeId(node.id)}
                  onMouseLeave={() => setHoveredNodeId(null)}
                >
                  {node.label}
                </button>
              );
            })}
          </div>

          <SpotlightCard style={{ marginTop: "20px" }}>
            <span className={styles.code} style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--signal)" }}>
              {coreMap.selectedKicker} · {coreMap.centerLabel}
            </span>
            <h3 className={styles.h3} style={{ margin: "8px 0 8px" }}>
              {selectedNode.label}
            </h3>
            <p className={styles.body} style={{ margin: 0 }}>
              {selectedNode.description}
            </p>
            <div className={styles.actions}>
              <ActionButton variant="primary" cursor="Open" to={selectedNode.href}>
                {coreMap.linkLabel}
              </ActionButton>
            </div>
          </SpotlightCard>
        </div>

        <div data-no-swipe style={{ minHeight: "300px" }} aria-hidden="true" />
      </div>
    </div>
  );
}

export function createH12Map(content: HomeContent): ChapterModule {
  return {
    id: "map",
    label: "The living map",
    act: "Building",
    surface: "ink",
    steps: 1,
    transition: "depth-zoom",
    anchors: [content.coreMap.anchor],
    scene: () => ({ preset: "map" }),
    Component: (props) => <H12Map content={content} {...props} />,
  };
}
