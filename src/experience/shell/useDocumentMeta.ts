import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const ROUTE_META: Array<{ match: RegExp; title: string; description: string }> = [
  { match: /^\/$/, title: "Oktavianus Samuel — Core Server Portfolio", description: "Portfolio of Oktavianus Samuel Minarto: Android, Automation, AI, and Network Systems." },
  { match: /^\/projects/, title: "Projects — Oktavianus Samuel", description: "Things built when noticing friction across software, Android, AI, and automation." },
  { match: /^\/experiences/, title: "Experiences — Oktavianus Samuel", description: "Leadership, volunteering, teaching, and technical growth experiences." },
  { match: /^\/lead-self/, title: "Lead Self — Oktavianus Samuel", description: "Lead Self reflection: identity, core values, mission, and the Core Server self-symbol." },
  { match: /^\/articles/, title: "Notes & Reflections — Oktavianus Samuel", description: "Writing on software systems, learning notes, and personal growth." },
  { match: /^\/resume/, title: "Resume — Oktavianus Samuel", description: "Compact professional profile, downloadable CV, and technical certifications." },
  { match: /^\/systems/, title: "Live Systems — Oktavianus Samuel", description: "Deployed platforms, APIs, and living systems." },
  { match: /^\/contact/, title: "Contact — Oktavianus Samuel", description: "Connect with Oktavianus Samuel Minarto." },
];

export function useDocumentMeta() {
  const { pathname } = useLocation();

  useEffect(() => {
    if (pathname.startsWith("/articles/")) return;
    const entry = ROUTE_META.find((r) => r.match.test(pathname)) ?? ROUTE_META[0];
    document.title = entry.title;

    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "description");
      document.head.appendChild(meta);
    }
    meta.setAttribute("content", entry.description);
  }, [pathname]);
}
