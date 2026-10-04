import { useState } from "react";
import { useGameSessionStore } from "../stores/game-session-store.js";
import { useTranslation } from "../../i18n/i18n-context.js";
import { Dialog } from "./Dialog.js";

const COPIED_FEEDBACK_MS = 1800;

/**
 * The moderator's code for getting back in, with a copy button and a
 * line on when to use it. Renders nothing for anyone but the moderator —
 * the server only ever sends the code to them, so for everyone else there
 * is nothing to show.
 */
export function ModeratorSecretCard(): JSX.Element | null {
  const moderatorSecret = useGameSessionStore((state) => state.moderatorSecret);
  const sessionCode = useGameSessionStore((state) => state.sessionCode);
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);
  // Hidden until asked for: the waiting room is often on a projector or a
  // shared screen, and anyone who reads this code can take the game over.
  const [isRevealed, setIsRevealed] = useState(false);

  if (moderatorSecret === null) {
    return null;
  }

  async function handleCopy(): Promise<void> {
    if (moderatorSecret === null) {
      return;
    }

    try {
      await navigator.clipboard.writeText(moderatorSecret);
      setCopied(true);
      window.setTimeout(() => setCopied(false), COPIED_FEEDBACK_MS);
    } catch {
      // Clipboard access can be refused (no permission, or an insecure
      // LAN address); the code is on screen to copy by hand either way.
    }
  }

  return (
    <div
      style={{
        display: "grid",
        gap: "0.5rem",
        padding: "0.9rem 1rem",
        borderRadius: "12px",
        border: "1px dashed var(--theme-accent)",
        background: "color-mix(in srgb, var(--theme-accent) 6%, transparent)",
      }}
    >
      <span style={{ fontSize: "0.75rem", color: "var(--theme-ink-muted)" }}>
        {t("moderatorSecret.title")}
      </span>
      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
        <span
          className="text-mono"
          aria-label={isRevealed ? moderatorSecret : t("moderatorSecret.hiddenLabel")}
          style={{
            fontSize: "1.4rem",
            fontWeight: 700,
            letterSpacing: "0.12em",
            filter: isRevealed ? "none" : "blur(7px)",
            userSelect: isRevealed ? "text" : "none",
            transition: "filter 200ms ease",
          }}
        >
          {/* Placeholder characters while hidden, so the blur hides nothing real. */}
          {isRevealed ? moderatorSecret : "XXXX-XXXX"}
        </span>
        <button
          type="button"
          className="ui-focusable"
          onClick={() => setIsRevealed((current) => !current)}
          style={{
            padding: "0.35rem 0.8rem",
            borderRadius: "8px",
            border: "1px solid var(--theme-ink-muted)",
            background: "transparent",
            color: "var(--theme-ink)",
            font: "inherit",
            fontSize: "0.78rem",
            cursor: "pointer",
          }}
        >
          {isRevealed ? t("moderatorSecret.hide") : t("moderatorSecret.show")}
        </button>
        <button
          type="button"
          className="ui-focusable"
          onClick={() => void handleCopy()}
          style={{
            padding: "0.35rem 0.8rem",
            borderRadius: "8px",
            border: "1px solid var(--theme-accent)",
            background: copied ? "var(--theme-accent)" : "transparent",
            color: copied ? "var(--theme-accent-ink)" : "var(--theme-accent)",
            font: "inherit",
            fontSize: "0.78rem",
            cursor: "pointer",
            transition: "background 150ms ease, color 150ms ease",
          }}
        >
          {copied ? t("moderatorSecret.copied") : t("moderatorSecret.copy")}
        </button>
      </div>
      <span style={{ fontSize: "0.75rem", color: "var(--theme-ink-muted)" }}>
        {t("moderatorSecret.hint", { code: sessionCode ?? "" })}
      </span>
    </div>
  );
}

/**
 * A top-bar button that shows the moderator's code mid-game, when the
 * waiting room where it is first shown has long since gone.
 */
export function ModeratorSecretButton(): JSX.Element | null {
  const moderatorSecret = useGameSessionStore((state) => state.moderatorSecret);
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);

  if (moderatorSecret === null) {
    return null;
  }

  return (
    <>
      <button
        type="button"
        className="ui-focusable"
        onClick={() => setIsOpen(true)}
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
        {t("moderatorSecret.button")}
      </button>
      <Dialog isOpen={isOpen} title={t("moderatorSecret.button")} onClose={() => setIsOpen(false)}>
        <ModeratorSecretCard />
      </Dialog>
    </>
  );
}
