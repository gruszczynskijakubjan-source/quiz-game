import { useEffect, useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import type { Socket } from "socket.io-client";
import {
  ERROR_CODES,
  MAX_DISPLAY_NAME_LENGTH,
  classicQuizModeConfigSchema,
  type ActionResult,
  type Quiz,
  type Theme,
} from "@quiz-game/contracts";
import {
  createSession,
  joinSession,
  peekSession,
  rejoinSession,
  updateTimerSettings,
} from "../../shared/realtime/realtime-client.js";
import { useRealtimeSocket } from "../../shared/realtime/realtime-socket-context.js";
import { useGameSessionStore } from "../../shared/stores/game-session-store.js";
import { PrimaryButton } from "../../shared/ui/PrimaryButton.js";
import { useTranslation } from "../../i18n/i18n-context.js";
import { ToggleSwitch } from "../../shared/ui/ToggleSwitch.js";
import { FileDropZone } from "../../shared/ui/FileDropZone.js";
import { DurationStepper } from "../../shared/ui/DurationStepper.js";
import { importQuizFile } from "./import-quiz-file.js";
import { Dialog } from "../../shared/ui/Dialog.js";
import { QuizLibraryList } from "../quiz-library/QuizLibraryList.js";
import { familiadaStageTheme } from "../game/modes/familiada/familiada-stage-theme.js";
import type { LibraryEntry } from "../quiz-library/quiz-library.js";
import {
  consumeAutoJoinNameFromUrl,
  consumeJoinCodeFromUrl,
  consumeViewerFlagFromUrl,
} from "../../app/join-link.js";
import { loadSessionIdentity } from "../../shared/stores/session-persistence.js";
import { openBlankViewerWindow, sendViewerToSession } from "../viewer/viewer-window.js";

const JOIN_CODE_MAX_LENGTH = 4;
const MS_PER_SECOND = 1000;
const DEFAULT_MODE_CONFIG = classicQuizModeConfigSchema.parse({});

/**
 * The pre-lobby step from docs/00-assumptions.md §3.2: the first player to
 * act becomes the moderator by creating a session (docs/09-moderator-authorization.md §2);
 * everyone else joins an existing one with the code the moderator shares.
 */
export function CreateOrJoinPanel(): JSX.Element {
  const [mode, setMode] = useState<"create" | "join">("create");
  const [displayName, setDisplayName] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [autoJoin, setAutoJoin] = useState<{
    code: string;
    name: string;
    asObserver: boolean;
  } | null>(null);
  const [joinAsObserver, setJoinAsObserver] = useState(false);
  const [isReclaimingModerator, setIsReclaimingModerator] = useState(false);
  const [moderatorSecretInput, setModeratorSecretInput] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadedQuiz, setUploadedQuiz] = useState<Quiz | null>(null);
  const [uploadedTheme, setUploadedTheme] = useState<Theme | null>(null);
  const [selectedLibraryId, setSelectedLibraryId] = useState<string | null>(null);
  const [isLibraryOpen, setIsLibraryOpen] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [abcdOpensAutomatically, setAbcdOpensAutomatically] = useState(
    DEFAULT_MODE_CONFIG.abcdOpensAutomatically,
  );
  const [abcdClosesAutomatically, setAbcdClosesAutomatically] = useState(
    DEFAULT_MODE_CONFIG.abcdClosesAutomatically,
  );
  const [buzzInTimeoutSeconds, setBuzzInTimeoutSeconds] = useState(
    DEFAULT_MODE_CONFIG.buzzInTimeoutMs / MS_PER_SECOND,
  );
  const [abcdTimeoutSeconds, setAbcdTimeoutSeconds] = useState(
    DEFAULT_MODE_CONFIG.abcdTimeoutMs / MS_PER_SECOND,
  );
  const socket = useRealtimeSocket();
  const setLocalIdentity = useGameSessionStore((state) => state.setLocalIdentity);
  const applyLobbyState = useGameSessionStore((state) => state.applyLobbyState);
  const setActiveTheme = useGameSessionStore((state) => state.setActiveTheme);
  const setCustomQuiz = useGameSessionStore((state) => state.setCustomQuiz);
  const setModeratorSecret = useGameSessionStore((state) => state.setModeratorSecret);
  const hydrateFromRejoin = useGameSessionStore((state) => state.hydrateFromRejoin);
  const setSessionOpensWithFamiliada = useGameSessionStore(
    (state) => state.setSessionOpensWithFamiliada,
  );
  const wasKicked = useGameSessionStore((state) => state.wasKicked);
  const dismissKickedNotice = useGameSessionStore((state) => state.dismissKickedNotice);
  const { t } = useTranslation();

  /** The server's reason in the player's language where there is one; its own English text otherwise. */
  function failureMessage(result: Extract<ActionResult, { ok: false }>): string {
    switch (result.code) {
      case ERROR_CODES.DISPLAY_NAME_TAKEN:
        return t("createJoin.errorNameTaken");
      case ERROR_CODES.SESSION_NOT_JOINABLE:
        return t("createJoin.errorSessionEnded");
      default:
        return result.message;
    }
  }

  /*
   * Dress the join form in the session's theme as soon as its code is
   * known, from the QR link or typed in, so a player arriving at the game
   * sees the room it will look like rather than the default theme. A
   * code that does not match a session simply changes nothing.
   */
  useEffect(() => {
    const code = joinCode.trim().toUpperCase();

    if (mode !== "join" || code.length !== JOIN_CODE_MAX_LENGTH || socket === null) {
      return undefined;
    }

    let cancelled = false;

    void peekSession(socket, { sessionCode: code }).then((result) => {
      if (cancelled || !result.ok) {
        return;
      }

      setSessionOpensWithFamiliada(result.opensWithFamiliada);
      setActiveTheme(result.opensWithFamiliada ? familiadaStageTheme : result.theme);
    });

    return () => {
      cancelled = true;
    };
  }, [mode, joinCode, socket, setActiveTheme, setSessionOpensWithFamiliada]);

  useEffect(() => {
    const nameFromLink = consumeAutoJoinNameFromUrl();
    const isViewerLink = consumeViewerFlagFromUrl();
    const codeFromLink = consumeJoinCodeFromUrl();

    // A window that already belongs to this session (the viewer screen
    // reopened, say) rejoins with its saved identity instead of joining
    // a second time under the same name.
    const alreadyInSession = loadSessionIdentity()?.sessionCode === codeFromLink?.toUpperCase();

    if (codeFromLink !== null && nameFromLink !== null && !alreadyInSession) {
      setAutoJoin({ code: codeFromLink, name: nameFromLink, asObserver: isViewerLink });
    }

    if (codeFromLink !== null) {
      setMode("join");
      setJoinCode(codeFromLink);
    }
  }, []);

  /*
   * A Test Mode player window arrives with both the code and a name, and
   * joins straight away, so a test game is three windows with nobody
   * typing anything.
   */
  useEffect(() => {
    if (autoJoin === null || socket === null) {
      return;
    }

    setAutoJoin(null);
    setIsSubmitting(true);
    void joinAsPlayer(socket, autoJoin.name, autoJoin.code, autoJoin.asObserver);
  }, [autoJoin, socket]);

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
    setSelectedLibraryId(null);
    setUploadedFileName(file.name);
    setActiveTheme(result.theme);
  }

  function handleLibrarySelected(entry: LibraryEntry): void {
    setError(null);
    setUploadedQuiz(entry.createQuiz());
    setUploadedTheme(entry.theme);
    setSelectedLibraryId(entry.id);
    setUploadedFileName(null);
    setIsLibraryOpen(false);
    // Dress the lobby in the chosen quiz's theme straight away, so the
    // choice is visible before the session even exists. Familiada has no
    // theme of its own and shows its set's palette instead.
    setActiveTheme(entry.theme ?? familiadaStageTheme);
  }

  /**
   * Back into the moderator's seat with the session code and the
   * moderator code, from any browser. The server answers exactly as it
   * does for an ordinary reconnect, so the rest of the app picks up where
   * the game is without knowing how the moderator got back.
   */
  async function handleReclaimModerator(): Promise<void> {
    if (socket === null) {
      setError(t("createJoin.errorNotConnected"));
      return;
    }

    if (joinCode.trim() === "" || moderatorSecretInput.trim() === "") {
      setError(t("createJoin.errorReclaimIncomplete"));
      return;
    }

    setError(null);
    setIsSubmitting(true);
    const result = await rejoinSession(socket, {
      sessionCode: joinCode.trim().toUpperCase(),
      moderatorSecret: moderatorSecretInput.trim(),
    });
    setIsSubmitting(false);

    if (!result.ok) {
      setError(result.message);
      return;
    }

    hydrateFromRejoin(result);
  }

  async function handleSubmit(): Promise<void> {
    if (mode === "join" && isReclaimingModerator) {
      await handleReclaimModerator();
      return;
    }

    const trimmedName = displayName.trim();

    if (trimmedName.length === 0) {
      setError(t("createJoin.errorNoName"));
      return;
    }

    if (trimmedName.length > MAX_DISPLAY_NAME_LENGTH) {
      setError(t("createJoin.errorNameTooLong", { max: String(MAX_DISPLAY_NAME_LENGTH) }));
      return;
    }

    dismissKickedNotice();

    if (socket === null) {
      setError(t("createJoin.errorNotConnected"));
      return;
    }

    setError(null);
    setIsSubmitting(true);

    if (mode === "create") {
      // Opened now, while the click still counts — see viewer-window.ts.
      const viewerWindow = openBlankViewerWindow();
      await createAsModerator(socket, trimmedName, viewerWindow);
    } else {
      await joinAsPlayer(socket, trimmedName);
    }
  }

  async function createAsModerator(
    connectedSocket: Socket,
    trimmedName: string,
    viewerWindow: Window | null,
  ): Promise<void> {
    const result = await createSession(connectedSocket, {
      displayName: trimmedName,
      ...(uploadedQuiz !== null ? { quiz: uploadedQuiz } : {}),
      ...(uploadedTheme !== null ? { theme: uploadedTheme } : {}),
    });
    setIsSubmitting(false);

    if (!result.ok) {
      viewerWindow?.close();
      setError(failureMessage(result));
      return;
    }

    sendViewerToSession(viewerWindow, result.lobby.sessionCode, t("viewer.name"));

    setLocalIdentity(result.lobby.sessionCode, {
      playerId: result.playerId,
      displayName: trimmedName,
      role: "moderator",
    });
    applyLobbyState(result.lobby);
    setActiveTheme(result.theme);
    setModeratorSecret(result.moderatorSecret);
    setCustomQuiz(uploadedQuiz);
    void updateTimerSettings(connectedSocket, {
      abcdOpensAutomatically,
      abcdClosesAutomatically,
      buzzInTimeoutMs: buzzInTimeoutSeconds * MS_PER_SECOND,
      abcdTimeoutMs: abcdTimeoutSeconds * MS_PER_SECOND,
      scope: "allQuestions",
    });
  }

  async function joinAsPlayer(
    connectedSocket: Socket,
    trimmedName: string,
    sessionCode = joinCode,
    asObserver = joinAsObserver,
  ): Promise<void> {
    const result = await joinSession(connectedSocket, {
      sessionCode: sessionCode.trim().toUpperCase(),
      displayName: trimmedName,
      asObserver,
    });
    setIsSubmitting(false);

    if (!result.ok) {
      setError(failureMessage(result));
      return;
    }

    setLocalIdentity(result.lobby.sessionCode, {
      playerId: result.playerId,
      // An observer whose name was taken is seated as "Ekran 2" and so on.
      displayName:
        result.lobby.players.find((player) => player.playerId === result.playerId)?.displayName ??
        trimmedName,
      role: asObserver ? "observer" : "player",
    });
    applyLobbyState(result.lobby);
    setActiveTheme(result.theme);
    setSessionOpensWithFamiliada(result.opensWithFamiliada);

    // Joining only answers with the lobby. Someone who joins a game
    // already under way — the viewer screen opened mid-game, above all —
    // also needs the round and the question on screen right now, which is
    // exactly what a rejoin returns.
    const current = await rejoinSession(connectedSocket, {
      sessionCode: result.lobby.sessionCode,
      playerId: result.playerId,
    });
    if (current.ok) {
      hydrateFromRejoin(current);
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

      {wasKicked && (
        <p role="status" style={{ color: "#e2504f", fontSize: "0.85rem", margin: 0 }}>
          {t("createJoin.kickedNotice")}
        </p>
      )}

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
            className="ui-field"
            style={{
              textTransform: "uppercase",
              letterSpacing: "0.15em",
              fontFamily: "var(--theme-font-mono)",
            }}
          />
        </Field>
      )}

      {mode === "join" && isReclaimingModerator && (
        <Field label={t("createJoin.moderatorSecret")}>
          <input
            value={moderatorSecretInput}
            onChange={(event) => setModeratorSecretInput(event.target.value)}
            placeholder="K7QM-4XWD"
            className="ui-field"
            autoComplete="off"
            style={{
              textTransform: "uppercase",
              letterSpacing: "0.15em",
              fontFamily: "var(--theme-font-mono)",
            }}
          />
        </Field>
      )}

      {!(mode === "join" && isReclaimingModerator) && (
        <Field label={t("createJoin.yourName")}>
          <input
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
            placeholder={t("createJoin.namePlaceholder")}
            maxLength={MAX_DISPLAY_NAME_LENGTH}
            className="ui-field"
          />
        </Field>
      )}

      {mode === "join" && !isReclaimingModerator && (
        <ToggleSwitch
          checked={joinAsObserver}
          onChange={setJoinAsObserver}
          label={t("createJoin.joinAsObserver")}
          hint={t("createJoin.joinAsObserverHint")}
        />
      )}

      {mode === "create" && (
        <div style={{ display: "grid", gap: "0.4rem" }}>
          <PrimaryButton onClick={() => setIsLibraryOpen(true)}>
            {t("createJoin.chooseQuiz")}
          </PrimaryButton>
          <Dialog
            isOpen={isLibraryOpen}
            title={t("createJoin.chooseQuiz")}
            onClose={() => setIsLibraryOpen(false)}
          >
            <QuizLibraryList onSelect={handleLibrarySelected} selectedId={selectedLibraryId} />
          </Dialog>
        </div>
      )}

      {mode === "create" && (
        <div style={{ display: "grid", gap: "0.4rem" }}>
          <FileDropZone
            accept="application/json,.json"
            title={t("createJoin.quizFileDropTitle")}
            hint={t("createJoin.quizFileDropHint")}
            fileName={uploadedFileName}
            onFile={(file) => void handleQuizFileSelected(file)}
          />
          {uploadedQuiz !== null && (
            <span style={{ fontSize: "0.8rem", color: "var(--theme-accent)" }}>
              {t("createJoin.quizFileLoaded", { title: uploadedQuiz.title })}
            </span>
          )}
        </div>
      )}

      {mode === "create" && (
        <div style={{ display: "grid", gap: "0.8rem" }}>
          <ToggleSwitch
            checked={abcdOpensAutomatically}
            onChange={setAbcdOpensAutomatically}
            label={t("timerSettings.autoOpenAbcd")}
            hint={t("timerSettings.autoOpenAbcdHint")}
          />
          <ToggleSwitch
            checked={abcdClosesAutomatically}
            onChange={setAbcdClosesAutomatically}
            label={t("timerSettings.autoCloseAbcd")}
            hint={t("timerSettings.autoCloseAbcdHint")}
          />
          <div style={{ display: "flex", gap: "1.5rem", flexWrap: "wrap" }}>
            <DurationStepper
              label={t("timerSettings.buzzInTimeout")}
              value={buzzInTimeoutSeconds}
              onChange={setBuzzInTimeoutSeconds}
              disabled={!abcdOpensAutomatically}
            />
            <DurationStepper
              label={t("timerSettings.abcdTimeout")}
              value={abcdTimeoutSeconds}
              onChange={setAbcdTimeoutSeconds}
              disabled={!abcdClosesAutomatically}
            />
          </div>
        </div>
      )}

      {error !== null && <p style={{ color: "#e2504f", fontSize: "0.8rem", margin: 0 }}>{error}</p>}

      <PrimaryButton onClick={() => void handleSubmit()} disabled={isSubmitting}>
        {mode === "create"
          ? t("createJoin.createButton")
          : isReclaimingModerator
            ? t("createJoin.reclaimButton")
            : t("createJoin.joinButton")}
      </PrimaryButton>

      {mode === "join" && (
        <button
          type="button"
          className="ui-focusable"
          onClick={() => {
            setIsReclaimingModerator((current) => !current);
            setError(null);
          }}
          style={{
            justifySelf: "center",
            border: "none",
            background: "transparent",
            color: "var(--theme-ink-muted)",
            font: "inherit",
            fontSize: "0.8rem",
            textDecoration: "underline",
            cursor: "pointer",
          }}
        >
          {isReclaimingModerator ? t("createJoin.reclaimBack") : t("createJoin.reclaimLink")}
        </button>
      )}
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
