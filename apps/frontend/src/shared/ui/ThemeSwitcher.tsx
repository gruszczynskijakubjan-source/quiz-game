import { BUILT_IN_THEMES } from "@quiz-game/contracts";
import { useGameSessionStore } from "../stores/game-session-store.js";
import { useRealtimeSocket } from "../realtime/realtime-socket-context.js";
import { setTheme } from "../realtime/realtime-client.js";
import { useTranslation } from "../../i18n/i18n-context.js";

/**
 * A corner control that lets the moderator swap the whole session to a
 * different built-in theme (colors, fonts, and now real background/click
 * audio — see packages/contracts/src/themes) live, mid-game, the same way
 * MuteToggle sits in the nav bar. Only rendered for the moderator: the
 * theme is session-wide, broadcast via moderator.setTheme -> themeChanged
 * to every client, so a player picking one for themselves wouldn't make
 * sense the way muting (a purely local preference) does.
 */
export function ThemeSwitcher(): JSX.Element | null {
  const socket = useRealtimeSocket();
  const localIdentity = useGameSessionStore((state) => state.localIdentity);
  const activeTheme = useGameSessionStore((state) => state.activeTheme);
  const { t } = useTranslation();

  if (localIdentity === null || localIdentity.role !== "moderator") {
    return null;
  }

  function handleChange(themeId: string): void {
    if (socket === null) {
      return;
    }

    void setTheme(socket, { themeId });
  }

  return (
    <select
      value={activeTheme.id}
      onChange={(event) => handleChange(event.target.value)}
      aria-label={t("theme.switcherLabel")}
      className="text-mono"
      style={{
        background: "transparent",
        color: "var(--theme-ink)",
        border: "1px solid var(--theme-ink-muted)",
        borderRadius: "999px",
        padding: "0.2rem 0.6rem",
        fontSize: "0.75rem",
      }}
    >
      {BUILT_IN_THEMES.map((theme) => (
        <option key={theme.id} value={theme.id}>
          {theme.displayName}
        </option>
      ))}
    </select>
  );
}
