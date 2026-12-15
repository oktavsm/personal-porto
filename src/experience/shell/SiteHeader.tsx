import { Link } from "react-router-dom";
import { useStage } from "../engine/StageContext";
import { BrandMark } from "../ui/glyphs";
import { Magnetic } from "../ui/Magnetic";
import styles from "./SiteHeader.module.css";

export function SiteHeader() {
  const { menuOpen, setMenuOpen, hasStage, goTo } = useStage();

  return (
    <header className={styles.header}>
      <Link
        className={styles.brand}
        to="/"
        aria-label="Oktavianus Samuel, back to start"
        onClick={() => {
          setMenuOpen(false);
          if (hasStage) goTo(0, 0, "ui");
        }}
      >
        <BrandMark size={20} />
        <span>Oktavianus Samuel</span>
      </Link>

      <Magnetic>
        <button
          type="button"
          className={styles.menuBtn}
          aria-expanded={menuOpen}
          aria-controls="xp-menu-overlay"
          data-cursor={menuOpen ? "Close" : "Menu"}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <span>{menuOpen ? "Close" : "Menu"}</span>
          <span className={styles.bars} aria-hidden="true">
            <i />
            <i />
          </span>
        </button>
      </Magnetic>
    </header>
  );
}
