import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { experienceEnabled } from "./experience/flags";
import "./styles/globals.css";

// Theme Studio: apply saved CSS variables from the API on startup.
const legacyThemeVarMap: Record<string, string> = {
  background: "--bg",
  surface: "--surface",
  surfaceSoft: "--bg-2",
  card: "--card",
  cardHover: "--card-2",
  border: "--border",
  textPrimary: "--text",
  textSecondary: "--muted",
  textMuted: "--muted-2",
  accent: "--accent",
  accentSoft: "--accent-soft",
  accentDim: "--accent-dim",
  fontScale: "--font-scale",
  articleAlign: "--article-align",
  articleWidth: "--article-width",
  sectionSpacing: "--section-space",
  cardRadius: "--card-radius",
  buttonRadius: "--button-radius",
  heroGlowOpacity: "--hero-glow-opacity",
  heroGlowPosition: "--hero-glow-pos",
};

const readingThemeVarMap: Record<string, string> = {
  background: "--read-bg",
  surface: "--read-surface",
  surfaceSoft: "--read-surface-soft",
  card: "--read-card",
  cardHover: "--read-card-hover",
  border: "--read-border",
  textPrimary: "--read-text",
  textSecondary: "--read-text-muted",
  textMuted: "--read-text-faint",
  accent: "--read-accent",
  accentSoft: "--read-accent-soft",
  accentDim: "--read-accent-dim",
  fontScale: "--read-font-scale",
  articleAlign: "--read-align",
  articleWidth: "--read-width",
};

async function applyTheme() {
  try {
    const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || "";
    const res = await fetch(`${apiBaseUrl}/api/public/theme`);
    if (!res.ok) return;
    const { data } = (await res.json()) as { data: Record<string, string> };
    const root = document.documentElement;
    const isXp = experienceEnabled();

    for (const [key, cssVar] of Object.entries(readingThemeVarMap)) {
      if (data[key]) root.style.setProperty(cssVar, data[key]);
    }

    if (!isXp) {
      for (const [key, cssVar] of Object.entries(legacyThemeVarMap)) {
        if (data[key]) root.style.setProperty(cssVar, data[key]);
      }
    }
  } catch {
    // Silently ignore — default CSS vars remain
  }
}

void applyTheme();

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
);
