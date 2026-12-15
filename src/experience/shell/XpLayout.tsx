import { lazy, Suspense, useEffect } from "react";
import { Outlet } from "react-router-dom";
import { MusicProvider } from "../../components/MusicPlayer";
import { StageProvider, useStage } from "../engine/StageContext";
import { ChatButton } from "./ChatButton";
import { ContextCursor } from "./ContextCursor";
import { CoreIsland } from "./CoreIsland";
import { Hint } from "./Hint";
import { Loader } from "./Loader";
import { MenuOverlay } from "./MenuOverlay";
import { RouteRail } from "./RouteRail";
import { RouteTransition } from "./RouteTransition";
import { SiteHeader } from "./SiteHeader";
import { useDocumentMeta } from "./useDocumentMeta";
import "../../styles/tokens.css";
import "../fonts";
import "../styles/base.css";

const CoreServerCanvas = lazy(() => import("../scene/CoreServerCanvas"));

function XpShellFrame() {
  const { hasStage } = useStage();
  useDocumentMeta();

  return (
    <>
      <Suspense fallback={null}>
        <CoreServerCanvas />
      </Suspense>
      <Loader />
      <SiteHeader />
      <CoreIsland />
      <RouteRail />
      <MenuOverlay />
      <ContextCursor />
      <ChatButton />
      <Hint />
      <main id="xp-main">
        <RouteTransition>
          <Outlet />
        </RouteTransition>
      </main>
      {hasStage ? null : (
        <footer
          style={{
            borderTop: "1px solid var(--line)",
            padding: "20px var(--gutter)",
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            gap: "12px",
            fontSize: "13px",
            color: "var(--text-muted)",
          }}
        >
          <span>Built with reflection, structure, and purpose.</span>
          <span>Still improving, one system at a time.</span>
        </footer>
      )}
    </>
  );
}

export default function XpLayout() {
  useEffect(() => {
    const html = document.documentElement;
    html.classList.add("xp");

    try {
      if (window.self !== window.top) {
        html.classList.add("is-embedded");
        document.body.classList.add("is-embedded");
      }
    } catch {
      html.classList.add("is-embedded");
      document.body.classList.add("is-embedded");
    }

    return () => {
      html.classList.remove("xp", "xp-chapters", "xp-doc-mode", "xp-cursor-none");
    };
  }, []);

  return (
    <MusicProvider autoPlayOnMount={false}>
      <StageProvider>
        <XpShellFrame />
      </StageProvider>
    </MusicProvider>
  );
}
