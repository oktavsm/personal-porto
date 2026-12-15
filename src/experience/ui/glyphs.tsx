export function BrandMark({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 22 22" fill="none" aria-hidden="true">
      <rect x="2" y="3" width="18" height="2.4" rx="1" fill="currentColor" />
      <rect x="2" y="9.8" width="12.5" height="2.4" rx="1" fill="currentColor" />
      <rect x="2" y="16.6" width="18" height="2.4" rx="1" fill="currentColor" />
    </svg>
  );
}

export function ValueGlyph({ index, size = 40 }: { index: number; size?: number }) {
  if (index === 0) {
    // Stability: stacked balanced lines
    return (
      <svg width={size} height={size} viewBox="0 0 44 44" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <line x1="6" y1="32" x2="38" y2="32" />
        <line x1="12" y1="24" x2="32" y2="24" />
        <line x1="17" y1="16" x2="27" y2="16" />
      </svg>
    );
  }
  if (index === 1) {
    // Structure: four modular squares
    return (
      <svg width={size} height={size} viewBox="0 0 44 44" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <rect x="6" y="6" width="13" height="13" />
        <rect x="25" y="6" width="13" height="13" />
        <rect x="6" y="25" width="13" height="13" />
        <rect x="25" y="25" width="13" height="13" />
      </svg>
    );
  }
  if (index === 2) {
    // Usefulness: rising vector with arrow
    return (
      <svg width={size} height={size} viewBox="0 0 44 44" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M8 30 L18 20 L24 26 L36 12" />
        <path d="M28 12 H36 V20" />
      </svg>
    );
  }
  if (index === 3) {
    // Empathy: two overlapping circles
    return (
      <svg width={size} height={size} viewBox="0 0 44 44" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <circle cx="16" cy="22" r="10" />
        <circle cx="28" cy="22" r="10" />
      </svg>
    );
  }
  return null;
}
