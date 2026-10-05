import { useState } from "react";
import {
  guessThePictureModeConfigSchema,
  type Quiz,
  type RevealMode,
  type RevealStyle,
  type Theme,
} from "@quiz-game/contracts";
import { createSession, updateTimerSettings } from "../../shared/realtime/realtime-client.js";
import { useRealtimeSocket } from "../../shared/realtime/realtime-socket-context.js";
import { useGameSessionStore } from "../../shared/stores/game-session-store.js";
import { PrimaryButton } from "../../shared/ui/PrimaryButton.js";
import { DemoQuizButton } from "../../shared/ui/DemoQuizButton.js";
import { JoinQrCode } from "../../shared/ui/JoinQrCode.js";
import { PictureRevealFields } from "../../shared/ui/PictureRevealFields.js";
import { useTranslation } from "../../i18n/i18n-context.js";
import { createDemoPictureQuiz } from "../lobby/demo-picture-quiz.js";
import { createDemoFamiliadaQuiz } from "../lobby/demo-familiada-quiz.js";
import { createThemedDemoQuizzes } from "../lobby/themed-demo-quizzes.js";
import {
  assignTestPlayersOnArrival,
  closePlayerWindows,
  createTestTeams,
  openBlankPlayerWindows,
  sendPlayerWindowsToSession,
  type TestPlayer,
} from "./test-player-windows.js";

const THEMED_DEMO_QUIZZES = createThemedDemoQuizzes();
const MS_PER_SECOND = 1000;
const DEFAULT_PICTURE_MODE_CONFIG = guessThePictureModeConfigSchema.parse({});

/**
 * Quick ways to try each mode and theme: every button here starts a test
 * session straight away, which the moderator can begin alone, with a QR
 * code and an "open as player" shortcut right below so both views can be
 * clicked through. These used to sit on the lobby's create form, where
 * they crowded out the real choice of what to play; the lobby now offers
 * the predefined quizzes instead, and the try-outs live here.
 *
 * The picture-round settings apply to the two picture demos only.
 */
export function TestModeScreen(): JSX.Element {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [popupsBlocked, setPopupsBlocked] = useState(false);
  const [pictureRevealMode, setPictureRevealMode] = useState<RevealMode>(
    DEFAULT_PICTURE_MODE_CONFIG.revealMode,
  );
  const [pictureRevealDurationSeconds, setPictureRevealDurationSeconds] = useState(
    DEFAULT_PICTURE_MODE_CONFIG.revealDurationMs / MS_PER_SECOND,
  );
  const [pictureRevealStepPercent, setPictureRevealStepPercent] = useState(
    DEFAULT_PICTURE_MODE_CONFIG.revealStepPercent,
  );

  const socket = useRealtimeSocket();
  const sessionCode = useGameSessionStore((state) => state.sessionCode);
  const leaveSession = useGameSessionStore((state) => state.leaveSession);
  const setLocalIdentity = useGameSessionStore((state) => state.setLocalIdentity);
  const applyLobbyState = useGameSessionStore((state) => state.applyLobbyState);
  const setActiveTheme = useGameSessionStore((state) => state.setActiveTheme);
  const setCustomQuiz = useGameSessionStore((state) => state.setCustomQuiz);
  const setTestSession = useGameSessionStore((state) => state.setTestSession);
  const setModeratorSecret = useGameSessionStore((state) => state.setModeratorSecret);
  const { t } = useTranslation();

  async function startTestSession(quiz: Quiz, theme: Theme | null): Promise<void> {
    if (socket === null) {
      setError(t("createJoin.errorNotConnected"));
      return;
    }

    // This window stays the moderator; the two players get windows of
    // their own, opened now while the click still counts (see
    // openBlankPlayerWindows), in different teams.
    const testPlayers: ReadonlyArray<TestPlayer> = [
      { name: t("testMode.player1"), teamName: t("testMode.teamA") },
      { name: t("testMode.player2"), teamName: t("testMode.teamB") },
    ];
    const playerWindows = openBlankPlayerWindows(testPlayers.length);
    setPopupsBlocked(playerWindows.some((playerWindow) => playerWindow === null));

    setError(null);
    setIsSubmitting(true);
    leaveSession();

    const displayName = t("testMode.moderatorName");
    const result = await createSession(socket, {
      displayName,
      quiz,
      ...(theme !== null ? { theme } : {}),
    });

    setIsSubmitting(false);

    if (!result.ok) {
      closePlayerWindows(playerWindows);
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
    setCustomQuiz(quiz);
    setTestSession(true);
    setModeratorSecret(result.moderatorSecret);
    void updateTimerSettings(socket, { scope: "allQuestions" });

    await createTestTeams(socket, testPlayers);
    assignTestPlayersOnArrival(socket, testPlayers);
    sendPlayerWindowsToSession(playerWindows, result.lobby.sessionCode, testPlayers);
  }

  function pictureDemo(revealStyle: RevealStyle): Quiz {
    return createDemoPictureQuiz(revealStyle, {
      revealMode: pictureRevealMode,
      revealDurationMs: pictureRevealDurationSeconds * MS_PER_SECOND,
      revealStepPercent: pictureRevealStepPercent,
    });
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
        maxWidth: "36rem",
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

      <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
        <DemoQuizButton
          label={t("createJoin.tryPictureDemoBlur")}
          onClick={() => void startTestSession(pictureDemo("blur"), null)}
        />
        <DemoQuizButton
          label={t("createJoin.tryPictureDemoMosaic")}
          onClick={() => void startTestSession(pictureDemo("mosaic"), null)}
        />
        <DemoQuizButton
          label={t("createJoin.tryFamiliadaDemo")}
          onClick={() => void startTestSession(createDemoFamiliadaQuiz(), null)}
        />
      </div>

      <span className="text-mono" style={{ fontSize: "0.7rem", opacity: 0.6 }}>
        {t("createJoin.tryThemedDemosHint")}
      </span>
      <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
        {THEMED_DEMO_QUIZZES.map((entry) => (
          <DemoQuizButton
            key={entry.theme.id}
            label={t("createJoin.tryThemedDemo", { theme: entry.theme.displayName })}
            onClick={() => void startTestSession(entry.quiz, entry.theme)}
          />
        ))}
      </div>

      <div
        style={{
          display: "grid",
          gap: "0.6rem",
          padding: "1rem",
          borderRadius: "12px",
          border: "1px solid color-mix(in srgb, var(--theme-ink-muted) 60%, transparent)",
        }}
      >
        <span style={{ fontSize: "0.75rem", color: "var(--theme-ink-muted)" }}>
          {t("createJoin.pictureRevealSettingsHint")}
        </span>
        <PictureRevealFields
          revealMode={pictureRevealMode}
          onRevealModeChange={setPictureRevealMode}
          durationSeconds={pictureRevealDurationSeconds}
          onDurationSecondsChange={setPictureRevealDurationSeconds}
          stepPercent={pictureRevealStepPercent}
          onStepPercentChange={setPictureRevealStepPercent}
        />
      </div>

      {isSubmitting && (
        <p className="text-muted" style={{ fontSize: "0.8rem", margin: 0 }}>
          {t("testMode.starting")}
        </p>
      )}
      {popupsBlocked && (
        <p style={{ color: "#e2504f", fontSize: "0.8rem", margin: 0 }}>
          {t("testMode.popupsBlocked")}
        </p>
      )}
      {error !== null && <p style={{ color: "#e2504f", fontSize: "0.8rem", margin: 0 }}>{error}</p>}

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
