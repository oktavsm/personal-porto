import { useLayoutEffect, useRef, type ReactNode } from "react";
import { attachMagnetic, type MagneticOptions } from "../motion/magnetic";

type MagneticProps = MagneticOptions & {
  children: ReactNode;
  className?: string;
};

export function Magnetic({ children, className, radius, strength, max }: MagneticProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    return attachMagnetic(el, { radius, strength, max });
  }, [radius, strength, max]);

  return (
    <span ref={ref} className={className} style={{ display: "inline-block" }}>
      {children}
    </span>
  );
}
