import fs from "node:fs";
import path from "node:path";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

const SITE_URL = "https://oktaavsm.xyz";

interface StaticRouteSeo {
  route: string;
  title: string;
  description: string;
  heading: string;
  summary: string;
}

const STATIC_ROUTES: StaticRouteSeo[] = [
  {
    route: "projects",
    title: "Projects — Oktavianus Samuel Minarto",
    description:
      "Selected full-stack web, Android, MLOps, automation, and systems engineering projects built by Oktavianus Samuel Minarto (oktavsm).",
    heading: "Projects — Oktavianus Samuel Minarto",
    summary:
      "Explore systems built across web, Android, cloud/DevOps, and AI: Predictive Autoscaling MLOps (K3s, FastAPI, MLflow, Prometheus, Grafana), Titip.in (React, TypeScript, Laravel, PostgreSQL pgvector, Kotlin), WasteNot (Kotlin, Go Fiber, YOLO, Gemini), agy-tern (TypeScript, Bun), UAP Packet Tracer Autograder (Python), and n8n Personal Assistant.",
  },
  {
    route: "experiences",
    title: "Experiences — Oktavianus Samuel Minarto",
    description:
      "Laboratory, teaching assistant, leadership, and software engineering experiences of Oktavianus Samuel Minarto at Universitas Brawijaya and beyond.",
    heading: "Experiences — Oktavianus Samuel Minarto",
    summary:
      "Experience across Information Centric Networking (ICN) Laboratory at FILKOM UB (Education Division), Laboratory Teaching Assistant for Programming Fundamentals, Operating Systems, and Computer Networks, TELADAN Scholar (Tanoto Foundation), IDCamp Expert graduate, Cisco Networking Academy, and SOI Asia.",
  },
  {
    route: "resume",
    title: "Resume — Oktavianus Samuel Minarto",
    description:
      "Curriculum vitae, technical stack, education at Universitas Brawijaya, and achievements of Oktavianus Samuel Minarto.",
    heading: "Resume — Oktavianus Samuel Minarto",
    summary:
      "Informatics Engineering undergraduate at Universitas Brawijaya (FILKOM UB). Technical focus spanning React, TypeScript, Fastify, Laravel, Go, Kotlin, Jetpack Compose, Docker, Kubernetes, Nginx, PostgreSQL, Prometheus, Grafana, and AI workflow automation.",
  },
  {
    route: "systems",
    title: "Systems — Oktavianus Samuel Minarto",
    description:
      "Live infrastructure, services, deployment architecture, and self-hosted systems maintained by Oktavianus Samuel Minarto.",
    heading: "Systems — Oktavianus Samuel Minarto",
    summary:
      "Overview of live infrastructure, self-hosted services, blue-green CI/CD pipelines, monitoring dashboards, and experimental playground services hosted at oktaavsm.xyz and pg.oktaavsm.xyz.",
  },
  {
    route: "articles",
    title: "Articles — Oktavianus Samuel Minarto",
    description:
      "Engineering notes, reflections, and essays on software systems, infrastructure, and learning by Oktavianus Samuel Minarto.",
    heading: "Articles — Oktavianus Samuel Minarto",
    summary:
      "Written engineering notes, project retrospectives, and reflections on building reliable software systems and growing as a developer.",
  },
  {
    route: "lead-self",
    title: "Lead Self — Oktavianus Samuel Minarto",
    description:
      "Reflections on personal growth, leadership principles, and learning habits by Oktavianus Samuel Minarto (TELADAN Scholar).",
    heading: "Lead Self — Oktavianus Samuel Minarto",
    summary:
      "Personal leadership principles, reflection frameworks, and lessons from the Tanoto Foundation TELADAN scholarship and campus leadership roles.",
  },
  {
    route: "contact",
    title: "Contact — Oktavianus Samuel Minarto",
    description:
      "Get in touch with Oktavianus Samuel Minarto for software engineering collaboration, technical discussions, and opportunities.",
    heading: "Contact — Oktavianus Samuel Minarto",
    summary:
      "Reach Oktavianus Samuel Minarto via oktaavsm.xyz, GitHub (@oktavsm), LinkedIn (linkedin.com/in/oktaavsm), or email.",
  },
];

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function replaceMetaContent(html: string, attrName: "name" | "property", key: string, content: string): string {
  const escaped = escapeHtml(content);
  const pattern = new RegExp(
    `(<meta\\s+[^>]*${attrName}="${key}"[^>]*content=")([^"]*)("[^>]*>)`,
    "i",
  );
  return html.replace(pattern, `$1${escaped}$3`);
}

function buildRouteHtml(baseHtml: string, entry: StaticRouteSeo): string {
  const url = `${SITE_URL}/${entry.route}`;
  let html = baseHtml;

  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(entry.title)}</title>`);
  html = html.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
    `<link rel="canonical" href="${url}" />`,
  );

  html = replaceMetaContent(html, "name", "description", entry.description);
  html = replaceMetaContent(html, "property", "og:url", url);
  html = replaceMetaContent(html, "property", "og:title", entry.title);
  html = replaceMetaContent(html, "property", "og:description", entry.description);
  html = replaceMetaContent(html, "name", "twitter:title", entry.title);
  html = replaceMetaContent(html, "name", "twitter:description", entry.description);

  const fallbackMain = `<main>
        <h1>${escapeHtml(entry.heading)}</h1>
        <p>${escapeHtml(entry.summary)}</p>
        <nav aria-label="Primary links">
          <a href="${SITE_URL}/">Home</a>
          <a href="${SITE_URL}/projects">Projects</a>
          <a href="${SITE_URL}/experiences">Experiences</a>
          <a href="${SITE_URL}/resume">Resume</a>
          <a href="${SITE_URL}/systems">Systems</a>
          <a href="${SITE_URL}/articles">Articles</a>
          <a href="${SITE_URL}/lead-self">Lead Self</a>
          <a href="${SITE_URL}/contact">Contact</a>
        </nav>
      </main>`;

  html = html.replace(/<main>[\s\S]*?<\/main>/i, fallbackMain);
  return html;
}

function staticSeoPagesPlugin(): Plugin {
  return {
    name: "static-seo-pages",
    closeBundle() {
      const distDir = path.resolve(process.cwd(), "dist");
      const indexPath = path.join(distDir, "index.html");
      if (!fs.existsSync(indexPath)) return;

      const baseHtml = fs.readFileSync(indexPath, "utf-8");

      // Dynamic SPA fallback (e.g. /projects/:slug, /articles/:slug) without hardcoded homepage canonical
      const fallback200Html = baseHtml.replace(/\s*<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>\s*/i, "\n");
      fs.writeFileSync(path.join(distDir, "200.html"), fallback200Html, "utf-8");

      // Per-route static HTML with unique canonical, title, description, OG tags, and semantic content
      for (const entry of STATIC_ROUTES) {
        const routeDir = path.join(distDir, entry.route);
        fs.mkdirSync(routeDir, { recursive: true });
        fs.writeFileSync(path.join(routeDir, "index.html"), buildRouteHtml(baseHtml, entry), "utf-8");
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), staticSeoPagesPlugin()],
  server: {
    proxy: {
      "/api": "http://127.0.0.1:3000",
      "/uploads": "http://127.0.0.1:3000",
    },
  },
});
