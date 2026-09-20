import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { motion } from "framer-motion";
import {
  classicQuizModeConfigSchema,
  guessThePictureModeConfigSchema,
  type Quiz,
  type RevealMode,
  type RevealStyle,
  type Theme,
} from "@quiz-game/contracts";
import {
  createSession,
  joinSession,
  updateTimerSettings,
} from "../../shared/realtime/realtime-client.js";
import { useRealtimeSocket } from "../../shared/realtime/realtime-socket-context.js";
import { useGameSessionStore } from "../../shared/stores/game-session-store.js";
import { PrimaryButton } from "../../shared/ui/PrimaryButton.js";
import { useTranslation } from "../../i18n/i18n-context.js";
import { DemoQuizButton } from "../../shared/ui/DemoQuizButton.js";
import { importQuizFile } from "./import-quiz-file.js";
import { createDemoPictureQuiz } from "./demo-picture-quiz.js";
import { createDemoFamiliadaQuiz } from "./demo-familiada-quiz.js";
import { createThemedDemoQuizzes, type ThemedDemoQuiz } from "./themed-demo-quizzes.js";
import { consumeJoinCodeFromUrl } from "../../app/join-link.js";

const THEMED_DEMO_QUIZZES = createThemedDemoQuizzes();
const JOIN_CODE_MAX_LENGTH = 4;
const MS_PER_SECOND = 1000;
const DEFAULT_MODE_CONFIG = classicQuizModeConfigSchema.parse({});
const DEFAULT_PICTURE_MODE_CONFIG = guessThePictureModeConfigSchema.parse({});

/**
 * The pre-lobby step from docs/00-assumptions.md §3.2: the first player to
 * act becomes the moderator by creating a session (docs/09-moderator-authorization.md §2);
 * everyone else joins an existing one with the code the moderator shares.
 */
export function CreateOrJoinPanel(): JSX.Element {
  const [mode, setMode] = useState<"create" | "join">("create");
  const [displayName, setDisplayName] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [joinAsObserver, setJoinAsObserver] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadedQuiz, setUploadedQuiz] = useState<Quiz | null>(null);
  const [uploadedTheme, setUploadedTheme] = useState<Theme | null>(null);
  const [abcdOpensAutomatically, setAbcdOpensAutomatically] = useState(
    DEFAULT_MODE_CONFIG.abcdOpensAutomatically,
  );
  const [buzzInTimeoutSeconds, setBuzzInTimeoutSeconds] = useState(
    DEFAULT_MODE_CONFIG.buzzInTimeoutMs / MS_PER_SECOND,
  );
  const [abcdTimeoutSeconds, setAbcdTimeoutSeconds] = useState(
    DEFAULT_MODE_CONFIG.abcdTimeoutMs / MS_PER_SECOND,
  );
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
  const setLocalIdentity = useGameSessionStore((state) => state.setLocalIdentity);
  const applyLobbyState = useGameSessionStore((state) => state.applyLobbyState);
  const setActiveTheme = useGameSessionStore((state) => state.setActiveTheme);
  const setCustomQuiz = useGameSessionStore((state) => state.setCustomQuiz);
  const { t } = useTranslation();

  useEffect(() => {
    const codeFromLink = consumeJoinCodeFromUrl();

    if (codeFromLink !== null) {
      setMode("join");
      setJoinCode(codeFromLink);
    }
  }, []);

  async function handleQuizFileSelected(file: File): Promise<void> {
    const result = await importQuizFile(file);

    if (result.outcome === "invalid") {
      setError(result.message);
      setUploadedQuiz(null);
      setUploadedTheme(null);
      return;
    }

    setError(null);
    setUploadedQuiz(result.quiz);
    setUploadedTheme(result.theme);
  }

  function handleUseDemoPictureQuiz(revealStyle: RevealStyle): void {
    setError(null);
    setUploadedQuiz(
      createDemoPictureQuiz(revealStyle, {
        revealMode: pictureRevealMode,
        revealDurationMs: pictureRevealDurationSeconds * MS_PER_SECOND,
        revealStepPercent: pictureRevealStepPercent,
      }),
    );
    setUploadedTheme(null);
  }

  function handleUseDemoFamiliadaQuiz(): void {
    setError(null);
    setUploadedQuiz(createDemoFamiliadaQuiz());
    setUploadedTheme(null);
  }

  function handleUseThemedDemo(entry: ThemedDemoQuiz): void {
    setError(null);
    setUploadedQuiz(entry.quiz);
    setUploadedTheme(entry.theme);
  }

  async function handleSubmit(): Promise<void> {
    const trimmedName = displayName.trim();

    if (trimmedName.length === 0) {
      setError(t("createJoin.errorNoName"));
      return;
    }

    if (socket === null) {
      setError(t("createJoin.errorNotConnected"));
      return;
    }

    setError(null);
    setIsSubmitting(true);

    const result =
      mode === "create"
        ? await createSession(socket, {
            displayName: trimmedName,
            ...(uploadedQuiz !== null ? { quiz: uploadedQuiz } : {}),
            ...(uploadedTheme !== null ? { theme: uploadedTheme } : {}),
          })
        : await joinSession(socket, {
            sessionCode: joinCode.trim().toUpperCase(),
            displayName: trimmedName,
            asObserver: joinAsObserver,
          });

    setIsSubmitting(false);

    if (!result.ok) {
      setError(result.message);
      return;
    }

    setLocalIdentity(result.lobby.sessionCode, {
      playerId: result.playerId,
      displayName: trimmedName,
      role: mode === "create" ? "moderator" : joinAsObserver ? "observer" : "player",
    });
    applyLobbyState(result.lobby);
    setActiveTheme(result.theme);

    if (mode === "create") {
      setCustomQuiz(uploadedQuiz);
      void updateTimerSettings(socket, {
        abcdOpensAutomatically,
        buzzInTimeoutMs: buzzInTimeoutSeconds * MS_PER_SECOND,
        abcdTimeoutMs: abcdTimeoutSeconds * MS_PER_SECOND,
        scope: "allQuestions",
      });
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="surface"
      style={{
        maxWidth: "26rem",
        margin: "4rem auto",
        padding: "2rem",
        display: "grid",
        gap: "1.25rem",
      }}
    >
      <h1 className="text-display" style={{ fontSize: "1.5rem", margin: 0 }}>
        QuizGame
      </h1>

      <div style={{ display: "flex", gap: "0.5rem" }}>
        <ModeTab
          label={t("createJoin.hostTab")}
          active={mode === "create"}
          onClick={() => setMode("create")}
        />
        <ModeTab
          label={t("createJoin.joinTab")}
          active={mode === "join"}
          onClick={() => setMode("join")}
        />
      </div>

      {mode === "join" && (
        <Field label={t("createJoin.sessionCode")}>
          <input
            value={joinCode}
            onChange={(event) => setJoinCode(event.target.value)}
            placeholder="7F2K"
            maxLength={JOIN_CODE_MAX_LENGTH}
            style={{
              ...inputStyle,
              textTransform: "uppercase",
              letterSpacing: "0.15em",
              fontFamily: "var(--theme-font-mono)",
            }}
          />
        </Field>
      )}

      {mode === "join" && (
        <label
          style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.85rem" }}
        >
          <input
            type="checkbox"
            checked={joinAsObserver}
            onChange={(event) => setJoinAsObserver(event.target.checked)}
          />
          {t("createJoin.joinAsObserver")}
        </label>
      )}

      <Field label={t("createJoin.yourName")}>
        <input
          value={displayName}
          onChange={(event) => setDisplayName(event.target.value)}
          placeholder={t("createJoin.namePlaceholder")}
          style={inputStyle}
        />
      </Field>

      {mode === "create" && (
        <Field label={t("createJoin.quizFile")}>
          <input
            type="file"
            accept="application/json,.json"
            onChange={(event) => {
              const file = event.target.files?.[0];

              if (file !== undefined) {
                void handleQuizFileSelected(file);
              }
            }}
            style={inputStyle}
          />
          {uploadedQuiz !== null && (
            <span className="text-mono" style={{ fontSize: "0.7rem", opacity: 0.8 }}>
              {t("createJoin.quizFileLoaded", { title: uploadedQuiz.title })}
            </span>
          )}
          <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
            <DemoQuizButton
              label={t("createJoin.tryPictureDemoBlur")}
              onClick={() => handleUseDemoPictureQuiz("blur")}
            />
            <DemoQuizButton
              label={t("createJoin.tryPictureDemoMosaic")}
              onClick={() => handleUseDemoPictureQuiz("mosaic")}
            />
            <DemoQuizButton
              label={t("createJoin.tryFamiliadaDemo")}
              onClick={handleUseDemoFamiliadaQuiz}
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
                onClick={() => handleUseThemedDemo(entry)}
              />
            ))}
          </div>
        </Field>
      )}

      {mode === "create" && (
        <div
          className="text-mono"
          style={{
            display: "grid",
            gap: "0.6rem",
            padding: "1rem",
            borderRadius: "8px",
            border: "1px solid var(--theme-ink-muted)",
            fontSize: "0.8rem",
          }}
        >
          <span style={{ opacity: 0.7 }}>{t("createJoin.pictureRevealSettingsHint")}</span>
          <div role="radiogroup" style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
            <label style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
              <input
                type="radio"
                name="picture-reveal-mode-pregame"
                checked={pictureRevealMode === "timer"}
                onChange={() => setPictureRevealMode("timer")}
              />
              {t("pictureRevealSettings.modeTimer")}
            </label>
            <label style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
              <input
                type="radio"
                name="picture-reveal-mode-pregame"
                checked={pictureRevealMode === "moderator"}
                onChange={() => setPictureRevealMode("moderator")}
              />
              {t("pictureRevealSettings.modeModerator")}
            </label>
          </div>
          <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
            <label style={{ display: "grid", gap: "0.25rem" }}>
              <span>{t("pictureRevealSettings.duration")}</span>
              <input
                type="number"
                min={1}
                value={pictureRevealDurationSeconds}
                disabled={pictureRevealMode !== "timer"}
                onChange={(event) => setPictureRevealDurationSeconds(Number(event.target.value))}
                style={{ width: "5rem" }}
              />
            </label>
            <label style={{ display: "grid", gap: "0.25rem" }}>
              <span>{t("pictureRevealSettings.step")}</span>
              <input
                type="number"
                min={1}
                max={100}
                value={pictureRevealStepPercent}
                disabled={pictureRevealMode !== "moderator"}
                onChange={(event) => setPictureRevealStepPercent(Number(event.target.value))}
                style={{ width: "5rem" }}
              />
            </label>
          </div>
        </div>
      )}

      {mode === "create" && (
        <div
          className="text-mono"
          style={{
            display: "grid",
            gap: "0.6rem",
            padding: "1rem",
            borderRadius: "8px",
            border: "1px solid var(--theme-ink-muted)",
            fontSize: "0.8rem",
          }}
        >
          <label style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <input
              type="checkbox"
              checked={abcdOpensAutomatically}
              onChange={(event) => setAbcdOpensAutomatically(event.target.checked)}
            />
            {t("timerSettings.autoOpenAbcd")}
          </label>
          <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
            <label style={{ display: "grid", gap: "0.25rem" }}>
              <span>{t("timerSettings.buzzInTimeout")}</span>
              <input
                type="number"
                min={1}
                value={buzzInTimeoutSeconds}
                disabled={!abcdOpensAutomatically}
                onChange={(event) => setBuzzInTimeoutSeconds(Number(event.target.value))}
                style={{ width: "5rem" }}
              />
            </label>
            <label style={{ display: "grid", gap: "0.25rem" }}>
              <span>{t("timerSettings.abcdTimeout")}</span>
              <input
                type="number"
                min={1}
                value={abcdTimeoutSeconds}
                onChange={(event) => setAbcdTimeoutSeconds(Number(event.target.value))}
                style={{ width: "5rem" }}
              />
            </label>
          </div>
        </div>
      )}

      {error !== null && <p style={{ color: "#e2504f", fontSize: "0.8rem", margin: 0 }}>{error}</p>}

      <PrimaryButton onClick={() => void handleSubmit()} disabled={isSubmitting}>
        {mode === "create" ? t("createJoin.createButton") : t("createJoin.joinButton")}
      </PrimaryButton>
    </motion.div>
  );
}

function ModeTab({
  label,
  active,
  onClick,
}: {
  readonly label: string;
  readonly active: boolean;
  readonly onClick: () => void;
}): JSX.Element {
  return (
    <button
      type="button"
      onClick={onClick}
      className="text-mono"
      style={{
        flex: 1,
        padding: "0.5rem",
        borderRadius: "8px",
        border: `1px solid ${active ? "var(--theme-accent)" : "var(--theme-ink-muted)"}`,
        background: active ? "var(--theme-surface)" : "transparent",
        color: active ? "var(--theme-ink)" : "var(--theme-ink-muted)",
        cursor: "pointer",
        fontSize: "0.75rem",
      }}
    >
      {label}
    </button>
  );
}

function Field({
  label,
  children,
}: {
  readonly label: string;
  readonly children: ReactNode;
}): JSX.Element {
  return (
    <label style={{ display: "grid", gap: "0.35rem" }}>
      <span className="text-mono" style={{ fontSize: "0.7rem" }}>
        {label}
      </span>
      {children}
    </label>
  );
}

const inputStyle: CSSProperties = {
  padding: "0.6rem 0.8rem",
  borderRadius: "8px",
  border: "1px solid var(--theme-ink-muted)",
  background: "transparent",
  color: "var(--theme-ink)",
};
