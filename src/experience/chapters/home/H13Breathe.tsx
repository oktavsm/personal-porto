import { FormattedText } from "../../../components/FormattedText";
import { useMusic } from "../../../components/MusicPlayer";
import type { HomeContent } from "../../../lib/homeContent";
import type { ChapterModule, ChapterRenderProps } from "../../engine/types";
import { ActionButton } from "../../ui/ActionButton";
import { KineticHeading } from "../../ui/KineticHeading";
import { SpotlightCard } from "../../ui/SpotlightCard";
import styles from "./chapters.module.css";

function H13Breathe({ content, active }: { content: HomeContent } & ChapterRenderProps) {
  const { music } = content;
  const { track, tracks, playing, blocked, play, pause, setTrack } = useMusic();

  return (
    <div className={styles.wrap}>
      <div className={styles.split}>
        <div>
          <p className={styles.eyebrow} data-in>
            <span className={styles.rule} />
            <span>{music.subtitle}</span>
          </p>
          <KineticHeading
            as="h2"
            text={music.title ?? "Some songs do not push me to be stronger."}
            active={active}
            className={styles.title}
            tabIndex={-1}
          />
          {(music.body ?? "").split(/\n{2,}/).filter(Boolean).map((p, idx) => (
            <p key={idx} className={idx === 1 ? styles.voiceLg : styles.lede} style={{ color: idx === 1 ? "var(--text)" : "var(--text-muted)" }} data-in>
              <FormattedText text={p} />
            </p>
          ))}
          {blocked ? (
            <p className={styles.body} style={{ color: "var(--signal)" }}>
              {music.blockedMessage}
            </p>
          ) : null}
        </div>

        <SpotlightCard>
          <div style={{ display: "grid", gap: "16px" }}>
            <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
              <img
                src={track.cover}
                alt={`${track.title} cover`}
                style={{ width: "84px", height: "84px", borderRadius: "10px", objectFit: "cover", border: "1px solid var(--line)" }}
              />
              <div>
                <span style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--signal)" }}>
                  {playing ? "Now playing" : "Soundtrack"}
                </span>
                <h3 className={styles.h3} style={{ marginTop: "4px" }}>
                  {track.title}
                </h3>
                <span style={{ fontSize: "14px", color: "var(--text-muted)" }}>{track.subtitle}</span>
              </div>
            </div>

            <p className={styles.body} style={{ margin: 0 }}>
              {track.note}
            </p>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", alignItems: "center" }}>
              <ActionButton
                variant="primary"
                cursor={playing ? "Pause" : "Play"}
                onClick={() => {
                  if (playing) pause();
                  else void play();
                }}
              >
                {playing ? "Pause track" : "Play track"}
              </ActionButton>
            </div>

            <div style={{ display: "grid", gap: "8px", borderTop: "1px solid var(--line)", paddingTop: "12px" }}>
              {tracks.map((item) => {
                const isSelected = item.id === track.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTrack(item)}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      minHeight: "44px",
                      padding: "var(--space-2) var(--space-3)",
                      borderRadius: "var(--radius-md)",
                      border: `1px solid ${isSelected ? "var(--signal)" : "var(--line)"}`,
                      background: isSelected ? "rgb(227 166 71 / 0.08)" : "transparent",
                      color: "var(--text)",
                      cursor: "pointer",
                      textAlign: "left",
                    }}
                  >
                    <strong style={{ fontSize: "14px" }}>{item.title}</strong>
                    <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>{item.subtitle}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </SpotlightCard>
      </div>
    </div>
  );
}

export function createH13Breathe(content: HomeContent): ChapterModule {
  return {
    id: "breathe",
    label: "Room to breathe",
    act: "Your turn",
    surface: "graphite",
    steps: 1,
    transition: "iris-reveal",
    anchors: [content.music.anchor],
    scene: () => ({ preset: "quiet" }),
    Component: (props) => <H13Breathe content={content} {...props} />,
  };
}
