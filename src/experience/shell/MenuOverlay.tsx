import { useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { useStage } from "../engine/StageContext";
import { gsap } from "../motion/gsap";
import { durationScale } from "../motion/reducedMotion";
import { EASE } from "../motion/tokens";
import { RollText } from "../ui/RollText";
import styles from "./MenuOverlay.module.css";

const PUBLIC_PAGES = [
  { to: "/", label: "Home" },
  { to: "/projects", label: "Projects" },
  { to: "/experiences", label: "Experiences" },
  { to: "/lead-self", label: "Lead Self" },
  { to: "/articles", label: "Articles" },
  { to: "/resume", label: "Resume" },
  { to: "/systems", label: "Systems" },
  { to: "/contact", label: "Contact" },
];

export function MenuOverlay() {
  const location = useLocation();
  const { menuOpen, setMenuOpen, hasStage, chapters, index, mode, toggleMode, goTo } = useStage();
  const rootRef = useRef<HTMLDivElement>(null);
  const preARef = useRef<HTMLDivElement>(null);
  const preBRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);
  const prevOpenRef = useRef(false);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    const preA = preARef.current;
    const preB = preBRef.current;
    const panel = panelRef.current;
    if (!root || !preA || !preB || !panel) return;

    const D = durationScale();

    if (menuOpen && !prevOpenRef.current) {
      prevOpenRef.current = true;
      tlRef.current?.kill();
      gsap.set(root, { visibility: "visible" });
      const items = panel.querySelectorAll("li");
      tlRef.current = gsap
        .timeline()
        .to([preA, preB, panel], {
          xPercent: -101,
          duration: 0.68 * D,
          ease: EASE.chapter,
          stagger: 0.08 * D,
          overwrite: true,
        })
        .fromTo(
          items,
          { y: 26, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.52 * D, ease: EASE.in, stagger: 0.025 * D },
          `-=${0.32 * D}`,
        )
        .add(() => {
          firstLinkRef.current?.focus({ preventScroll: true });
        });
    } else if (!menuOpen && prevOpenRef.current) {
      prevOpenRef.current = false;
      tlRef.current?.kill();
      tlRef.current = gsap
        .timeline({
          onComplete: () => {
            gsap.set(root, { visibility: "hidden" });
          },
        })
        .to([panel, preB, preA], {
          xPercent: 0,
          duration: 0.56 * D,
          ease: EASE.chapter,
          stagger: 0.055 * D,
          overwrite: true,
        });
    }
  }, [menuOpen]);

  // Escape & focus trap
  useEffect(() => {
    if (!menuOpen) return undefined;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setMenuOpen(false);
        return;
      }

      if (event.key === "Tab" && panelRef.current) {
        const focusables = Array.from(
          panelRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])"),
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen, setMenuOpen]);

  return (
    <div
      ref={rootRef}
      id="xp-menu-overlay"
      className={[styles.menu, menuOpen ? styles.menuOpen : ""].filter(Boolean).join(" ")}
      role="dialog"
      aria-modal="true"
      aria-label="Site navigation menu"
      aria-hidden={!menuOpen}
    >
      <div ref={preARef} className={[styles.pre, styles.preA].join(" ")} aria-hidden="true" />
      <div ref={preBRef} className={[styles.pre, styles.preB].join(" ")} aria-hidden="true" />

      <div ref={panelRef} className={styles.panel}>
        <div>
          <h2 className={styles.colTitle}>Pages</h2>
          <ul className={styles.pages}>
            {PUBLIC_PAGES.map((item, i) => (
              <li key={item.to}>
                <Link
                  ref={i === 0 ? firstLinkRef : undefined}
                  to={item.to}
                  data-cursor="Go"
                  onClick={() => setMenuOpen(false)}
                >
                  <span className={styles.pageNum}>P{i + 1}</span>
                  <RollText
                    text={item.label}
                    active={location.pathname === item.to}
                    className={styles.rollLink}
                  />
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          {hasStage && chapters.length > 0 ? (
            <>
              <h2 className={styles.colTitle}>The story, chapter by chapter</h2>
              <p className={styles.note}>
                Jump to any chapter directly, or switch between full-screen chapters and classic scrolling.
              </p>
              <ul className={styles.chapList}>
                {chapters.map((chapter, k) => (
                  <li key={chapter.id}>
                    <button
                      type="button"
                      className={styles.chapBtn}
                      aria-current={k === index ? "true" : undefined}
                      onClick={() => {
                        setMenuOpen(false);
                        window.setTimeout(() => goTo(k, undefined, "menu"), 260);
                      }}
                    >
                      <span className={styles.chapNum}>{String(k + 1).padStart(2, "0")}</span>
                      <span>
                        {chapter.label} <span className={styles.chapAct}>· {chapter.act}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                className={styles.docToggle}
                onClick={() => {
                  toggleMode();
                  setMenuOpen(false);
                }}
              >
                {mode === "document" ? "Return to chapters" : "Read as one long page"}
              </button>
            </>
          ) : (
            <>
              <h2 className={styles.colTitle}>Core Server Story</h2>
              <p className={styles.note}>
                Open the interactive chapter experience on Home or Lead Self to navigate the Core Server story step by step.
              </p>
              <Link
                to="/"
                className={styles.docToggle}
                onClick={() => setMenuOpen(false)}
              >
                Return to the story
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
