import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { PressFlourish, usePressFlourish } from "./PressFlourish.js";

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
  const { isActive, trigger } = usePressFlourish();

  function handleClick(): void {
    trigger();
    onClick?.();
  }

  return (
    <motion.button
      className="ui-primary-button"
      type={type}
      onClick={handleClick}
      disabled={disabled}
      whileTap={{ scale: 0.97 }}
      style={{
        position: "relative",
        overflow: "hidden",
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
      <PressFlourish active={isActive} />
    </motion.button>
  );
}
