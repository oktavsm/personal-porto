import { useEffect, useRef, type CSSProperties } from "react";
import { attachKinetic } from "../motion/kinetic";

type KineticHeadingProps = {
  as?: "h1" | "h2" | "h3" | "span";
  text: string;
  active?: boolean;
  className?: string;
  style?: CSSProperties;
  tabIndex?: number;
};

export function KineticHeading({
  as = "h2",
  text,
  active = true,
  className,
  style,
  tabIndex,
}: KineticHeadingProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !active) return undefined;
    return attachKinetic(el);
  }, [active, text]);

  const words = text.split(/\s+/).filter(Boolean);
  const Tag = as;

  return (
    <Tag
      ref={ref as never}
      className={["kinetic", className].filter(Boolean).join(" ")}
      style={{ fontFamily: "var(--f-display)", textWrap: "balance", ...style }}
      tabIndex={tabIndex}
    >
      {as !== "span" ? <span className="sr-only">{text}</span> : null}
      <span aria-hidden={as !== "span" ? "true" : undefined}>
        {words.map((word, wi) => (
          <span key={`${word}-${wi}`}>
            <span style={{ display: "inline-block", whiteSpace: "nowrap" }}>
              {Array.from(word).map((ch, ci) => (
                <span
                  key={`${wi}-${ci}`}
                  className="c"
                  data-k-char
                  style={{
                    display: "inline-block",
                    fontVariationSettings: `"opsz" 96, "wght" var(--wght, 600)`,
                  }}
                >
                  {ch}
                </span>
              ))}
            </span>
            {wi < words.length - 1 ? " " : null}
          </span>
        ))}
      </span>
    </Tag>
  );
}
