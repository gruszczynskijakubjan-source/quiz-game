import { useTranslation } from "../../i18n/i18n-context.js";
import { openViewerWindow } from "./viewer-window.js";

/**
 * The moderator's way back to the viewer screen: opens it if the browser
 * blocked it at the start or it has since been closed, and brings it
 * forward if it is already open.
 */
export function ViewerScreenButton({ sessionCode }: { readonly sessionCode: string }): JSX.Element {
  const { t } = useTranslation();

  return (
    <button
      type="button"
      className="ui-focusable"
      onClick={() => openViewerWindow(sessionCode, t("viewer.name"))}
      style={{
        padding: "0.25rem 0.75rem",
        borderRadius: "999px",
        border: "1px solid var(--theme-ink-muted)",
        background: "transparent",
        color: "var(--theme-ink)",
        font: "inherit",
        fontSize: "0.8rem",
        cursor: "pointer",
      }}
    >
      {t("viewer.openButton")}
    </button>
  );
}
