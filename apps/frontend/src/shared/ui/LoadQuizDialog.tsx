import { useState } from "react";
import { useTranslation } from "../../i18n/i18n-context.js";
import { Dialog } from "./Dialog.js";
import { LoadQuizControl } from "./LoadQuizControl.js";

/**
 * The moderator's "load a different quiz" control, as a top-bar button
 * that opens a dialog — a session-level action kept out of the game panel,
 * where it pushed the controls needed mid-question down the screen. The
 * dialog closes itself once a quiz is actually swapped in.
 */
export function LoadQuizDialog(): JSX.Element {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);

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

      <Dialog isOpen={isOpen} title={t("loadQuizControl.label")} onClose={() => setIsOpen(false)}>
        <LoadQuizControl onLoaded={() => setIsOpen(false)} />
      </Dialog>
    </>
  );
}
