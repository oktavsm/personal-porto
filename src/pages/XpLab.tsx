import { useEffect, useRef } from "react";
import { media } from "../data/media";
import { attachFollowPreview } from "../experience/motion/followPreview";
import { ActionButton } from "../experience/ui/ActionButton";
import previewStyles from "../experience/ui/FollowPreview.module.css";
import { ValueGlyph } from "../experience/ui/glyphs";
import { KineticHeading } from "../experience/ui/KineticHeading";
import { LensImage } from "../experience/ui/LensImage";
import { RollText } from "../experience/ui/RollText";
import { SpotlightCard } from "../experience/ui/SpotlightCard";
import { TiltCard } from "../experience/ui/TiltCard";

export default function XpLab() {
  const listRef = useRef<HTMLUListElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const list = listRef.current;
    const preview = previewRef.current;
    if (!list || !preview) return undefined;
    return attachFollowPreview(list, preview);
  }, []);

  return (
    <div style={{ padding: "calc(var(--header-h) + 36px) var(--gutter) 80px", display: "grid", gap: "36px" }}>
      <section data-surface="ink" style={{ padding: "32px", border: "1px solid var(--line)", borderRadius: "var(--radius-card)", background: "var(--surface)" }}>
        <p style={{ fontSize: "var(--t-label)", letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--text-muted)", margin: "0 0 12px" }}>
          Ink Surface · Interaction Kit Lab
        </p>
        <KineticHeading as="h1" text="Core System Typography & Proximity Weight" style={{ fontSize: "var(--t-title)", margin: "0 0 16px" }} />
        <p style={{ color: "var(--text-muted)", maxWidth: "38em", margin: "0 0 24px" }}>
          Primary text in bone, secondary in warm grey, and <span style={{ color: "var(--signal)" }}>amber signal</span> reserved strictly for route, LEDs, and key hover moments.
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", alignItems: "center" }}>
          <ActionButton variant="primary" cursor="Begin">
            Primary Action
          </ActionButton>
          <ActionButton variant="secondary" cursor="Open">
            Secondary Action
          </ActionButton>
          <a href="#xp-main" style={{ color: "var(--text)", textDecoration: "none", fontSize: "1.35rem", fontFamily: "var(--f-display)", fontWeight: 600 }}>
            <RollText text="Roll Link Hover" />
          </a>
        </div>
      </section>

      <section data-surface="graphite" style={{ position: "relative", padding: "32px", border: "1px solid var(--line)", borderRadius: "var(--radius-card)", background: "var(--surface)", overflow: "hidden" }}>
        <div style={{ position: "relative", zIndex: 1, display: "grid", gap: "24px" }}>
          <KineticHeading as="h2" text="Spotlight, Lens & 3D Tilt Cards" style={{ fontSize: "var(--t-h3)", margin: 0 }} />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "18px" }}>
            <LensImage src={media.profile} alt="Oktavianus Samuel profile" caption="Photo Lens" ratio="4 / 3" />

            <TiltCard
              flip
              ariaLabel="Stability flip card"
              front={
                <div style={{ display: "grid", gap: "16px" }}>
                  <ValueGlyph index={0} />
                  <h3 style={{ margin: 0, fontFamily: "var(--f-display)" }}>Stability (Flip)</h3>
                </div>
              }
              back={<p>Calmness is the space I create before choosing a response.</p>}
            />

            <SpotlightCard>
              <ValueGlyph index={1} />
              <h3 style={{ margin: "14px 0 8px", fontFamily: "var(--f-display)" }}>Spotlight Card</h3>
              <p style={{ margin: 0, color: "var(--text-muted)", fontSize: "var(--t-small)" }}>
                Pointer-tracking radial sheen and border highlight on hover.
              </p>
            </SpotlightCard>
          </div>
        </div>
      </section>

      <section data-surface="ink" style={{ padding: "32px", border: "1px solid var(--line)", borderRadius: "var(--radius-card)", background: "var(--surface)" }}>
        <p style={{ fontSize: "var(--t-label)", letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--text-muted)", margin: "0 0 12px" }}>
          Follow Preview Rows
        </p>
        <ul ref={listRef} style={{ listStyle: "none", margin: 0, padding: 0, borderBottom: "1px solid var(--line)" }}>
          <li data-preview={media.titipinLanding} style={{ borderTop: "1px solid var(--line)", padding: "18px 0", display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "16px" }}>
            <span style={{ fontFamily: "var(--f-display)", fontSize: "1.4rem", fontWeight: 600 }}>Titipin Platform</span>
            <span data-scramble data-scramble-text="Web" style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--text-muted)" }}>Web</span>
          </li>
          <li data-preview={media.n8nRouter} style={{ borderTop: "1px solid var(--line)", padding: "18px 0", display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "16px" }}>
            <span style={{ fontFamily: "var(--f-display)", fontSize: "1.4rem", fontWeight: 600 }}>n8n Personal Assistant</span>
            <span data-scramble data-scramble-text="Automation" style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--text-muted)" }}>Automation</span>
          </li>
        </ul>
        <div ref={previewRef} className={previewStyles.preview} aria-hidden="true" />
      </section>
    </div>
  );
}
