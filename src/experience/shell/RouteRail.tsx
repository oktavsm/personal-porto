import { useCallback, useEffect, useRef, useState } from "react";
import { useStage } from "../engine/StageContext";
import { gsap } from "../motion/gsap";
import { durationScale } from "../motion/reducedMotion";
import { scrambleText } from "../motion/scramble";
import { EASE } from "../motion/tokens";
import styles from "./RouteRail.module.css";

const RAIL_X = 42;
const BEND = 16;

function buildRailPath(height: number, count: number, turnIdx: number): string {
  if (count <= 1) return `M ${RAIL_X} 0 L ${RAIL_X} ${height}`;
  const y = (k: number) => (k / (count - 1)) * height;

  if (turnIdx < 0 || turnIdx >= count - 1) {
    return `M ${RAIL_X} 0 L ${RAIL_X} ${height}`;
  }

  const ty = y(turnIdx);
  const seg = y(1) - y(0);
  return `M ${RAIL_X} 0 L ${RAIL_X} ${ty} C ${RAIL_X} ${ty + seg * 0.5} ${RAIL_X - BEND} ${ty + seg * 0.4} ${RAIL_X - BEND} ${ty + seg} L ${RAIL_X - BEND} ${height}`;
}

export function RouteRail() {
  const { chapters, index, hasStage, turnAfterId, goTo } = useStage();
  const railRef = useRef<HTMLElement>(null);
  const trackRef = useRef<SVGPathElement>(null);
  const travelRef = useRef<SVGPathElement>(null);
  const travelLenRef = useRef(0);
  const [height, setHeight] = useState(500);

  const count = chapters.length;
  const turnIdx = turnAfterId ? chapters.findIndex((c) => c.id === turnAfterId) : -1;

  const updateTravel = useCallback(
    (animate: boolean) => {
      const travel = travelRef.current;
      const len = travelLenRef.current;
      if (!travel || len <= 0 || count <= 1) return;

      const targetY = (index / (count - 1)) * height;
      let lo = 0;
      let hi = len;
      for (let it = 0; it < 18; it++) {
        const mid = (lo + hi) / 2;
        if (travel.getPointAtLength(mid).y < targetY) lo = mid;
        else hi = mid;
      }

      gsap.to(travel, {
        strokeDashoffset: Math.max(0, len - hi),
        duration: animate ? 1.05 * durationScale() : 0,
        ease: EASE.chapter,
        overwrite: true,
      });
    },
    [count, height, index],
  );

  useEffect(() => {
    if (!hasStage || count <= 1) return undefined;
    const el = railRef.current;
    if (!el) return undefined;

    const measure = () => {
      const h = el.clientHeight || 500;
      setHeight(h);
      const d = buildRailPath(h, count, turnIdx);
      if (trackRef.current) trackRef.current.setAttribute("d", d);
      if (travelRef.current) {
        travelRef.current.setAttribute("d", d);
        const len = travelRef.current.getTotalLength();
        travelLenRef.current = len;
        travelRef.current.style.strokeDasharray = String(len);
        updateTravel(false);
      }
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [hasStage, count, turnIdx, updateTravel]);

  useEffect(() => {
    updateTravel(true);
  }, [index, updateTravel]);

  if (!hasStage || count <= 1) return null;

  return (
    <nav ref={railRef} className={styles.rail} aria-label="Chapters">
      <svg className={styles.svg} aria-hidden="true">
        <path ref={trackRef} className={styles.track} />
        <path ref={travelRef} className={styles.travel} />
      </svg>

      {chapters.map((chapter, k) => {
        const topPct = (k / (count - 1)) * 100;
        const afterTurn = turnIdx >= 0 && k > turnIdx;
        const rightPx = afterTurn ? 64 - RAIL_X + BEND : 64 - RAIL_X;

        return (
          <button
            key={chapter.id}
            type="button"
            className={[
              styles.stop,
              k < index ? styles.passed : "",
              k === index ? styles.current : "",
            ]
              .filter(Boolean)
              .join(" ")}
            style={{ top: `${topPct}%`, right: `${rightPx}px` }}
            aria-label={`Chapter ${k + 1}: ${chapter.label}`}
            aria-current={k === index ? "step" : undefined}
            onClick={() => goTo(k, undefined, "rail")}
            onPointerEnter={(e) => {
              const textSpan = e.currentTarget.querySelector<HTMLElement>("[data-rail-text]");
              scrambleText(textSpan, chapter.label, 0.42);
            }}
          >
            <span className={styles.label}>
              <span className={styles.labelNum}>{String(k + 1).padStart(2, "0")}</span>
              <span data-rail-text>{chapter.label}</span>
            </span>
          </button>
        );
      })}
    </nav>
  );
}
