import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useTranslation } from "../../i18n/i18n-context.js";
import { LoadQuizControl } from "./LoadQuizControl.js";

/**
 * The moderator's "load a different quiz" control, as a top-bar button
 * that opens a dialog — a session-level action kept out of the game panel,
 * where it pushed the controls needed mid-question down the screen.
 *
 * The dialog closes itself once a quiz is actually swapped in, and on
 * Escape or a click on the backdrop, so it never has to be dismissed by
 * hunting for a button.
 */
export function LoadQuizDialog(): JSX.Element {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    function closeOnEscape(event: KeyboardEvent): void {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [isOpen]);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        style={{
          padding: "0.25rem 0.75rem",
          borderRadius: "999px",
          border: "1px solid var(--theme-accent)",
          background: "transparent",
          color: "var(--theme-accent)",
          font: "inherit",
          fontSize: "0.8rem",
          cursor: "pointer",
        }}
      >
        {t("loadQuizControl.label")}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="load-quiz-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 50,
              display: "grid",
              placeItems: "center",
              padding: "1rem",
              background: "rgba(0, 0, 0, 0.6)",
            }}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={t("loadQuizControl.label")}
              initial={{ y: 16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 16, opacity: 0 }}
              onClick={(event) => event.stopPropagation()}
              className="surface"
              style={{
                width: "min(100%, 34rem)",
                maxHeight: "85vh",
                overflowY: "auto",
                overflowX: "hidden",
                padding: "1.5rem",
                display: "grid",
                gap: "1rem",
                textAlign: "left",
              }}
            >
              <div
                style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}
              >
                <h2 className="text-display" style={{ margin: 0, fontSize: "1.2rem" }}>
                  {t("loadQuizControl.label")}
                </h2>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label={t("common.close")}
                  style={{
                    border: "none",
                    background: "transparent",
                    color: "var(--theme-ink-muted)",
                    fontSize: "1.4rem",
                    lineHeight: 1,
                    cursor: "pointer",
                  }}
                >
                  ×
                </button>
              </div>

              <LoadQuizControl onLoaded={() => setIsOpen(false)} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
