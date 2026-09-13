import { motion } from "framer-motion";
import type { ReactNode } from "react";

export function PrimaryButton({
  children,
  onClick,
  disabled = false,
  type = "button",
}: {
  readonly children: ReactNode;
  readonly onClick?: () => void;
  readonly disabled?: boolean;
  readonly type?: "button" | "submit";
}): JSX.Element {
  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled}
      whileTap={disabled ? undefined : { scale: 0.97 }}
      style={{
        padding: "0.7rem 1.4rem",
        borderRadius: "8px",
        border: "none",
        background: disabled ? "var(--theme-ink-muted)" : "var(--theme-accent)",
        color: "var(--theme-accent-ink)",
        fontFamily: "var(--theme-font-body)",
        fontWeight: 600,
        cursor: disabled ? "not-allowed" : "pointer",
      }}
    >
      {children}
    </motion.button>
  );
}
