import { useEffect, useState } from "react";
import type { Socket } from "socket.io-client";
import { FAMILIADA_GAME_MODE_ID, GUESS_THE_MUSIC_GAME_MODE_ID } from "@quiz-game/contracts";
import { ThemeProvider } from "../theme/theme-provider.js";
import { familiadaStageTheme } from "../features/game/modes/familiada/familiada-stage-theme.js";
import { RealtimeSocketProvider } from "../shared/realtime/realtime-socket-context.js";
import { connectRealtimeClient, rejoinSession } from "../shared/realtime/realtime-client.js";
import { useGameSessionStore } from "../shared/stores/game-session-store.js";
import { clearSessionIdentity, loadSessionIdentity } from "../shared/stores/session-persistence.js";
import { AudioProvider } from "../shared/audio/audio-context.js";
import { useResolvedThemeSounds } from "../theme/use-resolved-theme-sounds.js";
import { BuzzSoundEffect } from "../shared/audio/BuzzSoundEffect.js";
import { ScoreCelebrationEffect } from "../shared/ui/ScoreCelebrationEffect.js";
import { MuteToggle } from "../shared/ui/MuteToggle.js";
import { ThemeSwitcher } from "../shared/ui/ThemeSwitcher.js";
import { LoadQuizDialog } from "../shared/ui/LoadQuizDialog.js";
import { ModeratorSecretButton } from "../shared/ui/ModeratorSecret.js";
import { ViewerScreenButton } from "../features/viewer/ViewerScreenButton.js";
import { claimViewerWindow } from "../features/viewer/viewer-window.js";
import { LobbyScreen } from "../features/lobby/LobbyScreen.js";
import { GameScreen } from "../features/game/GameScreen.js";
import { QuizCreatorScreen } from "../features/creator/QuizCreatorScreen.js";
import { ScoresScreen } from "../features/scores/ScoresScreen.js";
import { TestModeScreen } from "../features/test-mode/TestModeScreen.js";
import { ScoreboardOverlay } from "../shared/ui/ScoreboardOverlay.js";
import {
  ModeratorCountdownControl,
  ModeratorCountdownOverlay,
} from "../shared/ui/ModeratorCountdown.js";
import { LocaleProvider, useTranslation } from "../i18n/i18n-context.js";
import { SUPPORTED_LOCALES, type Locale } from "../i18n/translations.js";
import { defaultBackendUrl } from "./network-origin.js";
import "../theme/theme-tokens.css";

type Screen = "lobby" | "game" | "creator" | "scores" | "test-mode";

const BACKEND_URL = import.meta.env["VITE_BACKEND_URL"] ?? defaultBackendUrl();
const DISABLED_NAV_LINK_OPACITY = 0.4;

/**
 * The socket connects once, for the whole app session, because the lobby
 * (docs/00-assumptions.md §3.2) needs it before any game screen is shown —
 * createSession/joinSession are themselves socket calls (docs/08-api-surface.md §2).
 */
export function App(): JSX.Element {
  return (
    <LocaleProvider>
      <AppShell />
    </LocaleProvider>
  );
}

function AppShell(): JSX.Element {
  const [screen, setScreen] = useState<Screen>("lobby");
  const [socket, setSocket] = useState<Socket | null>(null);
  const sessionStatus = useGameSessionStore((state) => state.sessionStatus);
  const localIdentity = useGameSessionStore((state) => state.localIdentity);
  const activeTheme = useGameSessionStore((state) => state.activeTheme);
  const currentGameModeId = useGameSessionStore((state) => state.currentGameModeId);
  /**
   * A session whose quiz starts with Familiada already wears its set in
   * the waiting room, so the moderator sees what they picked rather than
   * the default theme until the first question.
   */
  const quizOpensWithFamiliada = useGameSessionStore(
    (state) =>
      state.sessionStatus === "lobby" &&
      (state.customQuiz?.rounds[0]?.gameModeId === FAMILIADA_GAME_MODE_ID ||
        state.sessionOpensWithFamiliada),
  );
  /**
   * Familiada takes the page over. Its board is an imitation of a
   * specific display, and leaving the header and buttons in the
   * moderator's chosen theme framed that board in, say, Astra Signal's
   * teal — the set read as an embedded widget rather than as the screen.
   *
   * The session's own theme stays put in the store, so it comes back
   * untouched when the moderator loads a different quiz. The audio
   * follows what is on screen rather than what is in the store, because
   * the mode brings its own cues — and no background loop, since the show
   * scores its moments and leaves the rest of the room quiet.
   */
  const presentedTheme =
    currentGameModeId === FAMILIADA_GAME_MODE_ID || quizOpensWithFamiliada
      ? familiadaStageTheme
      : activeTheme;
  const resolvedThemeSounds = useResolvedThemeSounds(presentedTheme);
  /**
   * Guess-the-music plays the fragment to be guessed, and the theme's
   * button clicks, buzz stings and background loop would talk over it.
   */
  const silenceThemeSounds = currentGameModeId === GUESS_THE_MUSIC_GAME_MODE_ID;
  const sessionCode = useGameSessionStore((state) => state.sessionCode);
  const { t } = useTranslation();
  // Runs before the socket below connects, so the viewer window never
  // rejoins under an identity it inherited from the moderator's tab.
  const [viewerScreen] = useState(claimViewerWindow);

  useEffect(() => {
    const connectedSocket = connectRealtimeClient(BACKEND_URL);
    setSocket(connectedSocket);

    // Reattaches to a session this browser already joined — after a
    // refresh, a closed tab, or a dropped connection — instead of leaving
    // the player stranded at the create-or-join screen with no way back in
    // (docs/00-assumptions.md §3.2). Re-runs on every "connect" (including
    // Socket.IO's own automatic reconnects), which is harmless: rejoining
    // with the same playerId just resyncs the latest state.
    connectedSocket.on("connect", () => {
      const storedIdentity = loadSessionIdentity();

      if (storedIdentity === null) {
        return;
      }

      void rejoinSession(connectedSocket, {
        sessionCode: storedIdentity.sessionCode,
        playerId: storedIdentity.playerId,
      }).then((result) => {
        if (result.ok) {
          useGameSessionStore.getState().hydrateFromRejoin(result);
        } else {
          clearSessionIdentity();
        }
      });
    });

    return () => {
      connectedSocket.disconnect();
    };
  }, []);

  useEffect(() => {
    if (sessionStatus === "active" && localIdentity !== null) {
      setScreen("game");
    }
  }, [sessionStatus, localIdentity]);

  // Removed by the moderator (or left): the game and scores tabs have
  // nothing to show any more, so go back to the join form.
  useEffect(() => {
    if (localIdentity === null) {
      setScreen((current) => (current === "game" || current === "scores" ? "lobby" : current));
    }
  }, [localIdentity]);

  return (
    <ThemeProvider theme={presentedTheme}>
      <AudioProvider sounds={resolvedThemeSounds} silenced={silenceThemeSounds}>
        <RealtimeSocketProvider socket={socket}>
          <BuzzSoundEffect />
          <ScoreCelebrationEffect />
          {/* The viewer screen goes up on the TV: no navigation bar on it. */}
          <nav
            style={{
              display: viewerScreen ? "none" : "flex",
              justifyContent: "center",
              gap: "1rem",
              padding: "1rem",
              borderBottom: "1px solid var(--theme-ink-muted)",
            }}
          >
            <NavLink
              label={t("nav.lobby")}
              active={screen === "lobby"}
              onClick={() => setScreen("lobby")}
            />
            <NavLink
              label={t("nav.game")}
              active={screen === "game"}
              onClick={() => setScreen("game")}
              disabled={localIdentity === null}
            />
            <NavLink
              label={t("nav.creator")}
              active={screen === "creator"}
              onClick={() => setScreen("creator")}
            />
            <NavLink
              label={t("nav.scores")}
              active={screen === "scores"}
              onClick={() => setScreen("scores")}
              disabled={localIdentity === null}
            />
            <NavLink
              label={t("nav.testMode")}
              active={screen === "test-mode"}
              onClick={() => setScreen("test-mode")}
            />
            {sessionCode !== null && <SessionCodeBadge sessionCode={sessionCode} />}
            {sessionCode !== null && localIdentity?.role === "moderator" && <LoadQuizDialog />}
            {sessionCode !== null && localIdentity?.role === "moderator" && (
              <ViewerScreenButton sessionCode={sessionCode} />
            )}
            {sessionCode !== null && localIdentity?.role === "moderator" && (
              <ModeratorCountdownControl />
            )}
            <ModeratorSecretButton />
            <ThemeSwitcher />
            <MuteToggle />
            <LanguageSwitcher />
          </nav>

          {screen === "lobby" && <LobbyScreen />}
          {screen === "game" && <GameScreen />}
          {screen === "creator" && <QuizCreatorScreen />}
          {screen === "scores" && <ScoresScreen />}
          {screen === "test-mode" && <TestModeScreen />}
          <ScoreboardOverlay />
          {sessionCode !== null && <ModeratorCountdownOverlay />}
        </RealtimeSocketProvider>
      </AudioProvider>
    </ThemeProvider>
  );
}

function SessionCodeBadge({ sessionCode }: { readonly sessionCode: string }): JSX.Element {
  const { t } = useTranslation();

  return (
    <span
      className="text-mono"
      title={t("waitingRoom.sessionCode")}
      style={{
        display: "flex",
        alignItems: "center",
        gap: "0.4rem",
        padding: "0.2rem 0.6rem",
        borderRadius: "999px",
        border: "1px solid var(--theme-ink-muted)",
        fontSize: "0.75rem",
      }}
    >
      <span style={{ opacity: 0.6 }}>{t("waitingRoom.sessionCode")}</span>
      <span style={{ letterSpacing: "0.15em" }}>{sessionCode}</span>
    </span>
  );
}

function LanguageSwitcher(): JSX.Element {
  const { locale, setLocale, t } = useTranslation();

  return (
    <select
      value={locale}
      onChange={(event) => setLocale(event.target.value as Locale)}
      aria-label={t("language.label")}
      className="text-mono"
      style={{
        marginLeft: "auto",
        background: "transparent",
        color: "var(--theme-ink)",
        border: "1px solid var(--theme-ink-muted)",
        borderRadius: "999px",
        padding: "0.2rem 0.5rem",
        fontSize: "0.75rem",
      }}
    >
      {SUPPORTED_LOCALES.map((supportedLocale) => (
        <option key={supportedLocale} value={supportedLocale}>
          {supportedLocale.toUpperCase()}
        </option>
      ))}
    </select>
  );
}

function NavLink({
  label,
  active,
  disabled = false,
  onClick,
}: {
  readonly label: string;
  readonly active: boolean;
  readonly disabled?: boolean;
  readonly onClick: () => void;
}): JSX.Element {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="text-mono"
      style={{
        background: "none",
        border: "none",
        padding: 0,
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? DISABLED_NAV_LINK_OPACITY : 1,
      }}
    >
      <span
        style={{
          padding: "0.2rem 0.6rem",
          borderRadius: "999px",
          background: active ? "var(--theme-accent)" : "transparent",
          color: active ? "var(--theme-accent-ink)" : "var(--theme-ink-muted)",
        }}
      >
        {label}
      </span>
    </button>
  );
}
