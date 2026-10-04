import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useTranslation } from "../../i18n/i18n-context.js";

/**
 * A modal window over the page: dimmed backdrop, a titled panel, and the
 * three ways out people expect — the × button, Escape, and a click on
 * the backdrop. Shared by every picker dialog so they all behave alike.
 */
export function Dialog({
  isOpen,
  title,
  onClose,
  children,
}: {
  readonly isOpen: boolean;
  readonly title: string;
  readonly onClose: () => void;
  readonly children: ReactNode;
}): JSX.Element {
  const { t } = useTranslation();

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    function closeOnEscape(event: KeyboardEvent): void {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [isOpen, onClose]);

  // Rendered into <body>, not where the Dialog sits in the tree: an
  // ancestor with a transform (the lobby panel's entrance animation, for
  // one) becomes the containing block for `position: fixed`, which shrank
  // the dialog to that panel and let its text show through.
  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="dialog-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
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
            aria-label={title}
            initial={{ y: 16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 16, opacity: 0 }}
            onClick={(event) => event.stopPropagation()}
            className="surface"
            style={{
              width: "min(100%, 40rem)",
              maxHeight: "85vh",
              overflowY: "auto",
              overflowX: "hidden",
              padding: "1.5rem",
              display: "grid",
              gap: "1rem",
              textAlign: "left",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h2 className="text-display" style={{ margin: 0, fontSize: "1.2rem" }}>
                {title}
              </h2>
              <button
                type="button"
                onClick={onClose}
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
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
