import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Magnetic } from "./Magnetic";
import styles from "./ActionButton.module.css";

type ActionButtonProps = {
  children: ReactNode;
  variant?: "primary" | "secondary";
  to?: string;
  href?: string;
  download?: string | boolean;
  cursor?: string;
  onClick?: () => void;
  type?: "button" | "submit";
  className?: string;
};

export function ActionButton({
  children,
  variant = "secondary",
  to,
  href,
  download,
  cursor,
  onClick,
  type = "button",
  className,
}: ActionButtonProps) {
  const classes = [styles.btn, variant === "primary" ? styles.primary : "", className].filter(Boolean).join(" ");

  const inner = (
    <>
      <span className={styles.fill} aria-hidden="true" />
      <span className={styles.label}>{children}</span>
    </>
  );

  if (to) {
    return (
      <Magnetic>
        <Link className={classes} to={to} data-cursor={cursor} onClick={onClick}>
          {inner}
        </Link>
      </Magnetic>
    );
  }

  if (href) {
    return (
      <Magnetic>
        <a
          className={classes}
          href={href}
          download={download}
          target={href.startsWith("http") ? "_blank" : undefined}
          rel={href.startsWith("http") ? "noreferrer" : undefined}
          data-cursor={cursor}
          onClick={onClick}
        >
          {inner}
        </a>
      </Magnetic>
    );
  }

  return (
    <Magnetic>
      <button type={type} className={classes} data-cursor={cursor} onClick={onClick}>
        {inner}
      </button>
    </Magnetic>
  );
}
