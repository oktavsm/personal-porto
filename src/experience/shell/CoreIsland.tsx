import { useEffect, useRef } from "react";
import { useMusic } from "../../components/MusicPlayer";
import { useStage } from "../engine/StageContext";
import { gsap } from "../motion/gsap";
import { durationScale, useReducedMotion } from "../motion/reducedMotion";
import { scrambleText } from "../motion/scramble";
import { EASE } from "../motion/tokens";
import { Magnetic } from "../ui/Magnetic";
import styles from "./CoreIsland.module.css";

export function CoreIsland() {
  const { chapters, index, hasStage, pageLabel, ledOn, setMenuOpen, menuOpen } = useStage();
  const { track, playing, blocked, play, pause } = useMusic();
  const reduced = useReducedMotion();

  const islandRef = useRef<HTMLDivElement>(null);
  const numRef = useRef<HTMLSpanElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const eqRef = useRef<HTMLSpanElement>(null);

  const currentChapter = chapters[index];
  const displayNum = hasStage ? String(index + 1).padStart(2, "0") : null;
  const displayTotal = hasStage ? String(chapters.length).padStart(2, "0") : null;
  const displayLabel = hasStage ? (currentChapter?.label ?? pageLabel) : pageLabel;
  const isLedLit = hasStage ? ledOn : playing;

  // Width morph + scramble readout when chapter/page/playing changes
  useEffect(() => {
    const island = islandRef.current;
    if (!island) return;

    const w0 = island.offsetWidth;
    if (numRef.current && displayNum) {
      scrambleText(numRef.current, displayNum, 0.35);
    }
    if (labelRef.current) {
      scrambleText(labelRef.current, displayLabel, 0.55);
    }
    const w1 = island.offsetWidth;

    if (!reduced && w0 > 0 && w1 > 0 && Math.abs(w1 - w0) > 2) {
      gsap.fromTo(
        island,
        { width: w0 },
        { width: w1, duration: 0.55 * durationScale(), ease: EASE.in, clearProps: "width" },
      );
    }
  }, [displayLabel, displayNum, playing, blocked, reduced]);

  // Equalizer bars animation while playing
  useEffect(() => {
    const eq = eqRef.current;
    if (!eq) return undefined;
    const bars = Array.from(eq.querySelectorAll("i"));
    if (bars.length === 0) return undefined;

    if (playing && !reduced) {
      const tween = gsap.to(bars, {
        height: () => 4 + Math.random() * 8,
        duration: 0.18,
        repeat: -1,
        repeatRefresh: true,
        stagger: 0.05,
        ease: "none",
      });
      return () => {
        tween.kill();
      };
    }

    gsap.to(bars, { height: 4, duration: 0.2 * durationScale() });
    return undefined;
  }, [playing, reduced]);

  const playLabel = blocked ? "Tap again to play" : playing ? "Pause" : "Soundtrack";

  return (
    <div ref={islandRef} className={styles.island} role="region" aria-label="Story and soundtrack status">
      <span className={[styles.led, !isLedLit ? styles.ledOff : ""].filter(Boolean).join(" ")} aria-hidden="true" />

      <button
        type="button"
        className={styles.readoutBtn}
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label={hasStage ? `Chapter ${index + 1} of ${chapters.length}: ${displayLabel}. Open menu` : `${displayLabel}. Open menu`}
        data-cursor="Menu"
      >
        {displayNum && displayTotal ? (
          <span>
            <span ref={numRef} className={styles.num}>
              {displayNum}
            </span>{" "}
            / {displayTotal}
          </span>
        ) : null}
        <span ref={labelRef} className={displayNum ? styles.lblWrap : undefined}>
          {displayLabel}
        </span>
      </button>

      <span className={styles.sep} aria-hidden="true" />

      {playing ? <span className={styles.track}>{track.title}</span> : null}

      <Magnetic radius={50} strength={0.22} max={8}>
        <button
          type="button"
          className={styles.play}
          aria-pressed={playing}
          data-cursor={playing ? "Pause" : "Play"}
          onClick={() => {
            if (playing) pause();
            else void play();
          }}
        >
          <span ref={eqRef} className={styles.eq} aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
          <span>{playLabel}</span>
        </button>
      </Magnetic>
    </div>
  );
}
