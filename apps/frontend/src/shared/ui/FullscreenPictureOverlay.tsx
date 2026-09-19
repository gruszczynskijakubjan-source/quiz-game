import type { ReactNode } from "react";
import { motion } from "framer-motion";

const OVERLAY_Z_INDEX = 50;

/**
 * The player-side effect of a moderator's "fullscreen for players" toggle
 * (moderator.setPictureFullscreen) — a fixed, full-viewport backdrop the
 * enlarged PictureReveal and buzz controls sit on top of. Real
 * `Element.requestFullscreen()` can't be triggered on another client's tab
 * from the moderator's, so every player's own client applies this overlay
 * locally in response to the broadcast event instead.
 */
export function FullscreenPictureOverlay({
  children,
}: {
  readonly children: ReactNode;
}): JSX.Element {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: OVERLAY_Z_INDEX,
        background: "var(--theme-background)",
        display: "grid",
        placeItems: "center",
        overflow: "auto",
        padding: "1.5rem",
      }}
    >
      <div style={{ width: "100%", maxWidth: "48rem", display: "grid", gap: "1.5rem" }}>
        {children}
      </div>
    </motion.div>
  );
}
