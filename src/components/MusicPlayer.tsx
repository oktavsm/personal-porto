import { Music, Pause, Play, Volume2 } from "lucide-react";
import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { media } from "../data/media";
import { bodyParagraphs } from "../lib/siteContent";
import { publicApi } from "../lib/publicApi";
import { FormattedText } from "./FormattedText";

type Track = {
  id: string;
  title: string;
  subtitle: string;
  src: string;
  cover: string;
  note: string;
};

type MusicContextValue = {
  track: Track;
  tracks: Track[];
  playing: boolean;
  blocked: boolean;
  setTrack: (track: Track) => void;
  nextTrack: () => void;
  play: () => Promise<void>;
  pause: () => void;
};

const fallbackTracks: Track[] = [
  {
    id: "evaluasi",
    title: "Evaluasi (Reprise)",
    subtitle: "Hindia",
    src: media.music.evaluasi,
    cover: media.music.evaluasiCover,
    note: "Raw, simple, and close. A song that gives room to pause without feeling like I have stopped trying.",
  },
  {
    id: "everything",
    title: "everything u are",
    subtitle: "Hindia",
    src: media.music.everything,
    cover: media.music.everythingCover,
    note: "A warmer kind of acceptance. It reminds me that being unfinished and tired is still human.",
  },
];

const MusicContext = createContext<MusicContextValue | null>(null);

export function useMusic() {
  const value = useContext(MusicContext);

  if (!value) {
    throw new Error("useMusic must be used inside MusicProvider");
  }

  return value;
}

export function MusicProvider({ children, autoPlayOnMount = true }: { children: ReactNode; autoPlayOnMount?: boolean }) {
  const [tracks, setTracks] = useState<Track[]>(fallbackTracks);
  const [track, setTrack] = useState<Track>(fallbackTracks[0]);
  const [playing, setPlaying] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  const nextTrack = useCallback(() => {
    setTrack((currentTrack) => {
      const currentIndex = tracks.findIndex((item) => item.id === currentTrack.id);
      const nextIndex = currentIndex >= 0 ? (currentIndex + 1) % tracks.length : 0;
      return tracks[nextIndex];
    });
  }, [tracks]);

  const play = useCallback(async () => {
    try {
      await audioRef.current?.play();
      setPlaying(true);
      setBlocked(false);
    } catch {
      setBlocked(true);
      setPlaying(false);
    }
  }, []);

  const pause = useCallback(() => {
    audioRef.current?.pause();
    setPlaying(false);
  }, []);

  useEffect(() => {
    audioRef.current?.load();
    if (autoPlayOnMount || playing) {
      void play();
    }
    // Browser autoplay policies may block this until the visitor interacts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [track]);

  useEffect(() => {
    let active = true;

    publicApi.music().then((response) => {
      if (!active || response.data.length === 0) return;

      const apiTracks = response.data
        .filter((item) => item.audioUrl && item.coverUrl)
        .map((item) => ({
          id: item.id,
          title: item.title,
          subtitle: item.artist,
          src: item.audioUrl as string,
          cover: item.coverUrl as string,
          note: item.note,
        }));

      if (apiTracks.length > 0) {
        setTracks(apiTracks);
        setTrack(apiTracks[0]);
      }
    }).catch(() => undefined);

    return () => {
      active = false;
    };
  }, []);

  const value = useMemo(
    () => ({ track, tracks, playing, blocked, setTrack, nextTrack, play, pause }),
    [blocked, nextTrack, pause, play, playing, track],
  );

  return (
    <MusicContext.Provider value={value}>
      <audio ref={audioRef} preload="metadata" onEnded={nextTrack}>
        <source src={track.src} type="audio/mpeg" />
      </audio>
      {children}
    </MusicContext.Provider>
  );
}

export function GlobalMusicPlayer() {
  const { track, playing, play, pause, nextTrack } = useMusic();

  return (
    <aside className="global-music-player" aria-label="Persistent music player">
      <Link className="global-music-jump" to="/#music" aria-label="Open music section">
        <img src={track.cover} alt={`${track.title} cover`} />
        <div className="global-music-copy">
          <span>Now playing</span>
          <strong>{track.title}</strong>
        </div>
      </Link>
      <button className="global-music-control" type="button" onClick={playing ? pause : play} aria-label={playing ? "Pause music" : "Play music"}>
        {playing ? <Pause size={16} /> : <Play size={16} />}
      </button>
      <button
        className="global-music-control"
        type="button"
        onClick={nextTrack}
        aria-label="Switch music track"
      >
        <Music size={16} />
      </button>
    </aside>
  );
}

type HomeMusicSectionProps = {
  kicker?: string;
  title?: string;
  body?: string;
  blockedMessage?: string;
  anchorId?: string;
};

export function HomeMusicSection({
  kicker = "Songs that give me space",
  title = "Some songs do not push me to be stronger.",
  body = "They simply give me space to breathe. Hindia's “everything u are” and “Evaluasi (Reprise)” do not feel like forced motivation. They feel calm, honest, and human — like a quiet reminder that I am allowed to rest and still continue.\n\nResting is not the opposite of trying. Sometimes, resting is how I keep trying.",
  blockedMessage = "Autoplay was blocked by the browser. Press play to start the soundtrack.",
  anchorId = "music",
}: HomeMusicSectionProps) {
  const { track, tracks, playing, blocked, play, pause, setTrack } = useMusic();
  const paragraphs = bodyParagraphs(body);

  return (
    <section className="music-section" id={anchorId} data-reveal>
      <div className="container music-grid">
        <div>
          <div className="section-kicker">{kicker}</div>
          <h2>{title}</h2>
          {paragraphs.map((paragraph) => (
            <p key={paragraph}><FormattedText text={paragraph} /></p>
          ))}
          {blocked ? (
            <p className="music-note">{blockedMessage}</p>
          ) : null}
        </div>

        <div className="music-player-card">
          <img src={track.cover} alt={`${track.title} cover`} />
          <div className="music-player-content">
            <div className="music-now">
              <Music size={16} />
              <span>Now selected</span>
            </div>
            <h3>{track.title}</h3>
            <p>{track.subtitle}</p>
            <p className="music-note">{track.note}</p>
            <div className="music-actions">
              <button className="btn btn-primary" type="button" onClick={playing ? pause : play}>
                {playing ? <Pause size={16} /> : <Play size={16} />}
                {playing ? "Pause" : "Play"}
              </button>
              <span className="music-loop">
                <Volume2 size={15} /> Playlist loop
              </span>
            </div>
          </div>
        </div>

        <div className="track-switcher">
          {tracks.map((item) => (
            <button
              className={`track-button ${item.id === track.id ? "track-button-active" : ""}`}
              type="button"
              key={item.id}
              onClick={() => setTrack(item)}
            >
              <img src={item.cover} alt={`${item.title} cover`} />
              <span>
                <strong>{item.title}</strong>
                <small>{item.subtitle}</small>
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
