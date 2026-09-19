import { useState, type CSSProperties } from "react";
import {
  BUILT_IN_THEMES,
  CLASSIC_QUIZ_GAME_MODE_ID,
  FAMILIADA_GAME_MODE_ID,
  GUESS_THE_PICTURE_GAME_MODE_ID,
  findBuiltInTheme,
  type Quiz,
} from "@quiz-game/contracts";
import { createSession, updateTimerSettings } from "../../shared/realtime/realtime-client.js";
import { useRealtimeSocket } from "../../shared/realtime/realtime-socket-context.js";
import { useGameSessionStore } from "../../shared/stores/game-session-store.js";
import { PrimaryButton } from "../../shared/ui/PrimaryButton.js";
import { JoinQrCode } from "../../shared/ui/JoinQrCode.js";
import { useTranslation } from "../../i18n/i18n-context.js";
import { createDemoPictureQuiz } from "../lobby/demo-picture-quiz.js";
import { createDemoFamiliadaQuiz } from "../lobby/demo-familiada-quiz.js";

type TestGameMode =
  | typeof CLASSIC_QUIZ_GAME_MODE_ID
  | typeof GUESS_THE_PICTURE_GAME_MODE_ID
  | typeof FAMILIADA_GAME_MODE_ID;

/** Classic-quiz has no frontend demo-quiz builder of its own — omitting `quiz` plays the backend's built-in demo round (apps/backend/src/game/domain/demo-round.ts), same as CreateOrJoinPanel's "leave blank" convention. */
function quizForMode(mode: TestGameMode): Quiz | undefined {
  switch (mode) {
    case CLASSIC_QUIZ_GAME_MODE_ID:
      return undefined;
    case GUESS_THE_PICTURE_GAME_MODE_ID:
      return createDemoPictureQuiz("blur");
    case FAMILIADA_GAME_MODE_ID:
      return createDemoFamiliadaQuiz();
  }
}

/**
 * A dev/QA harness: pick any built-in theme x game-mode combination and
 * start a real session for it in one click, with a QR code / "open as
 * player" shortcut right below so the moderator and player views can both
 * be clicked through quickly — without hand-filling CreateOrJoinPanel's
 * form or juggling a second browser tab's join flow for every combination.
 * Still a real session (same createSession call CreateOrJoinPanel makes),
 * just pre-wired for fast iteration rather than a "real" game.
 */
export function TestModeScreen(): JSX.Element {
  const [gameMode, setGameMode] = useState<TestGameMode>(CLASSIC_QUIZ_GAME_MODE_ID);
  const [themeId, setThemeId] = useState(BUILT_IN_THEMES[0]?.id ?? "");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const socket = useRealtimeSocket();
  const sessionCode = useGameSessionStore((state) => state.sessionCode);
  const leaveSession = useGameSessionStore((state) => state.leaveSession);
  const setLocalIdentity = useGameSessionStore((state) => state.setLocalIdentity);
  const applyLobbyState = useGameSessionStore((state) => state.applyLobbyState);
  const setActiveTheme = useGameSessionStore((state) => state.setActiveTheme);
  const setCustomQuiz = useGameSessionStore((state) => state.setCustomQuiz);
  const setTestSession = useGameSessionStore((state) => state.setTestSession);
  const { t } = useTranslation();

  async function handleStart(): Promise<void> {
    if (socket === null) {
      setError(t("createJoin.errorNotConnected"));
      return;
    }

    setError(null);
    setIsSubmitting(true);
    leaveSession();

    const theme = findBuiltInTheme(themeId);
    const quiz = quizForMode(gameMode);
    const displayName = t("testMode.moderatorName");

    const result = await createSession(socket, {
      displayName,
      ...(quiz !== undefined ? { quiz } : {}),
      ...(theme !== undefined ? { theme } : {}),
    });

    setIsSubmitting(false);

    if (!result.ok) {
      setError(result.message);
      return;
    }

    setLocalIdentity(result.lobby.sessionCode, {
      playerId: result.playerId,
      displayName,
      role: "moderator",
    });
    applyLobbyState(result.lobby);
    setActiveTheme(result.theme);
    setCustomQuiz(quiz ?? null);
    setTestSession(true);
    void updateTimerSettings(socket, { scope: "allQuestions" });
  }

  function handleOpenAsPlayer(): void {
    if (sessionCode === null) {
      return;
    }

    const joinUrl = `${window.location.origin}${window.location.pathname}?join=${sessionCode}`;
    window.open(joinUrl, "_blank", "noopener");
  }

  return (
    <div
      className="surface"
      style={{
        maxWidth: "30rem",
        margin: "3rem auto",
        padding: "2rem",
        display: "grid",
        gap: "1.25rem",
      }}
    >
      <h1 className="text-display" style={{ fontSize: "1.3rem", margin: 0 }}>
        {t("testMode.title")}
      </h1>
      <p className="text-muted" style={{ fontSize: "0.85rem", margin: 0 }}>
        {t("testMode.description")}
      </p>

      <label style={{ display: "grid", gap: "0.3rem" }}>
        <span className="text-mono" style={{ fontSize: "0.7rem" }}>
          {t("testMode.gameMode")}
        </span>
        <select
          value={gameMode}
          onChange={(event) => setGameMode(event.target.value as TestGameMode)}
          style={selectStyle}
        >
          <option value={CLASSIC_QUIZ_GAME_MODE_ID}>{t("testMode.modeClassicQuiz")}</option>
          <option value={GUESS_THE_PICTURE_GAME_MODE_ID}>
            {t("testMode.modeGuessThePicture")}
          </option>
          <option value={FAMILIADA_GAME_MODE_ID}>{t("testMode.modeFamiliada")}</option>
        </select>
      </label>

      <label style={{ display: "grid", gap: "0.3rem" }}>
        <span className="text-mono" style={{ fontSize: "0.7rem" }}>
          {t("testMode.theme")}
        </span>
        <select
          value={themeId}
          onChange={(event) => setThemeId(event.target.value)}
          style={selectStyle}
        >
          {BUILT_IN_THEMES.map((theme) => (
            <option key={theme.id} value={theme.id}>
              {theme.displayName}
            </option>
          ))}
        </select>
      </label>

      {error !== null && <p style={{ color: "#e2504f", fontSize: "0.8rem", margin: 0 }}>{error}</p>}

      <PrimaryButton onClick={() => void handleStart()} disabled={isSubmitting}>
        {t("testMode.start")}
      </PrimaryButton>

      {sessionCode !== null && (
        <div
          style={{
            display: "grid",
            gap: "0.75rem",
            justifyItems: "center",
            paddingTop: "1rem",
            borderTop: "1px solid var(--theme-ink-muted)",
          }}
        >
          <span className="text-mono" style={{ fontSize: "0.8rem" }}>
            {t("testMode.sessionReady", { code: sessionCode })}
          </span>
          <JoinQrCode sessionCode={sessionCode} />
          <PrimaryButton onClick={handleOpenAsPlayer}>{t("testMode.openAsPlayer")}</PrimaryButton>
        </div>
      )}
    </div>
  );
}

const selectStyle: CSSProperties = {
  padding: "0.55rem 0.7rem",
  borderRadius: "8px",
  border: "1px solid var(--theme-ink-muted)",
  background: "transparent",
  color: "var(--theme-ink)",
};
