import { Mail, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { CustomCursor } from "./CustomCursor";
import { GlobalMusicPlayer, MusicProvider } from "./MusicPlayer";
import { AskPortfolioChat } from "./interactive/AskPortfolioChat";

const SITE_URL = "https://oktaavsm.xyz";

const ROUTE_SEO: Array<{ match: (path: string) => boolean; title: string; description: string }> = [
  {
    match: (path) => path === "/",
    title: "Oktavianus Samuel Minarto — Core System Portfolio",
    description:
      "Portfolio of Oktavianus Samuel Minarto (oktavsm) — Informatics Engineering student at Universitas Brawijaya, TELADAN Scholar, and software engineer building web, Android, cloud/DevOps, and AI systems.",
  },
  {
    match: (path) => path.startsWith("/projects"),
    title: "Projects — Oktavianus Samuel Minarto",
    description: "Selected web, Android, MLOps, automation, and systems engineering projects built by Oktavianus Samuel Minarto.",
  },
  {
    match: (path) => path.startsWith("/experiences"),
    title: "Experiences — Oktavianus Samuel Minarto",
    description: "Laboratory, teaching assistant, leadership, and software engineering experiences of Oktavianus Samuel Minarto.",
  },
  {
    match: (path) => path.startsWith("/lead-self"),
    title: "Lead Self — Oktavianus Samuel Minarto",
    description: "Reflections on growth, leadership, and learning principles by Oktavianus Samuel Minarto.",
  },
  {
    match: (path) => path.startsWith("/articles"),
    title: "Articles — Oktavianus Samuel Minarto",
    description: "Engineering notes, reflections, and essays written by Oktavianus Samuel Minarto.",
  },
  {
    match: (path) => path.startsWith("/resume"),
    title: "Resume — Oktavianus Samuel Minarto",
    description: "Curriculum vitae, technical stack, education, and achievements of Oktavianus Samuel Minarto.",
  },
  {
    match: (path) => path.startsWith("/systems"),
    title: "Systems — Oktavianus Samuel Minarto",
    description: "Live infrastructure, services, and self-hosted systems maintained by Oktavianus Samuel Minarto.",
  },
  {
    match: (path) => path.startsWith("/contact"),
    title: "Contact — Oktavianus Samuel Minarto",
    description: "Get in touch with Oktavianus Samuel Minarto for engineering collaboration and opportunities.",
  },
];

const links = [
  { to: "/", label: "Home" },
  { to: "/projects", label: "Projects" },
  { to: "/experiences", label: "Experiences" },
  { to: "/lead-self", label: "Lead Self" },
  { to: "/articles", label: "Articles" },
  { to: "/resume", label: "Resume" },
  { to: "/systems", label: "Systems" },
];

export function Layout() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const isAdmin = location.pathname.startsWith("/admin");

  useEffect(() => {
    try {
      if (window.self !== window.top) {
        document.documentElement.classList.add("is-embedded");
        document.body.classList.add("is-embedded");
      }
    } catch {
      document.documentElement.classList.add("is-embedded");
      document.body.classList.add("is-embedded");
    }
  }, []);

  useEffect(() => {
    const matched = ROUTE_SEO.find((entry) => entry.match(location.pathname)) ?? ROUTE_SEO[0];
    document.title = matched.title;

    const descMeta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (descMeta) {
      descMeta.content = matched.description;
    }

    const cleanPath = location.pathname === "/" ? "/" : location.pathname.replace(/\/+$/, "");
    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = `${SITE_URL}${cleanPath}`;
  }, [location.pathname]);

  useEffect(() => {
    if (location.hash) {
      window.setTimeout(() => {
        document.querySelector(location.hash)?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 80);
      return;
    }

    window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
  }, [location.pathname, location.hash]);

  useEffect(() => {
    const revealSelector = "[data-reveal], section, .card";
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
          }
        });
      },
      { threshold: 0.08 },
    );

    const observed = new Set<Element>();
    const observeElements = (root: ParentNode = document) => {
      root.querySelectorAll(revealSelector).forEach((element) => {
        if (observed.has(element)) return;
        observed.add(element);
        observer.observe(element);
      });
    };

    observeElements();

    const mutationObserver = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (!(node instanceof Element)) return;
          if (node.matches(revealSelector) && !observed.has(node)) {
            observed.add(node);
            observer.observe(node);
          }
          observeElements(node);
        });
      });
    });

    mutationObserver.observe(document.body, { childList: true, subtree: true });

    return () => {
      mutationObserver.disconnect();
      observer.disconnect();
    };
  }, [location.pathname]);

  return (
    <MusicProvider>
      <CustomCursor />
      <header className="site-nav">
        <div className="nav-inner">
          <Link className="brand" to="/" onClick={() => setOpen(false)}>
            <span className="brand-dot" />
            <span>Oktavianus Samuel</span>
          </Link>
          <button className="nav-toggle" type="button" onClick={() => setOpen((value) => !value)} aria-label="Toggle menu">
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
          <nav className={`nav-links ${open ? "nav-links-open" : ""}`}>
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} onClick={() => setOpen(false)}>
                {link.label}
              </NavLink>
            ))}
            <NavLink className="nav-contact" to="/contact" onClick={() => setOpen(false)}>
              <Mail size={15} /> Contact
            </NavLink>
          </nav>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
      {isAdmin ? null : (
        <>
          <AskPortfolioChat />
          <GlobalMusicPlayer />
          <footer className="site-footer">
            <div className="container footer-inner">
              <span>Built with reflection, structure, and purpose.</span>
              <span>Still improving, one system at a time.</span>
            </div>
          </footer>
        </>
      )}
    </MusicProvider>
  );
}
