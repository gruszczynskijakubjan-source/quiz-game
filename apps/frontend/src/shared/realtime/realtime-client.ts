import { io, type Socket } from "socket.io-client";
import {
  CLASSIC_QUIZ_GAME_MODE_ID,
  FAMILIADA_GAME_MODE_ID,
  GUESS_THE_PICTURE_GAME_MODE_ID,
} from "@quiz-game/contracts";
import type {
  ActionResult,
  AdvancePhasePayload,
  AnswerAbcdPayload,
  AssignTeamPayload,
  CreateSessionPayload,
  CreateSessionResult,
  CreateTeamPayload,
  FamiliadaResolveBuzzPayload,
  FamiliadaRevealPayload,
  FamiliadaStealPayload,
  GameEvent,
  JoinSessionPayload,
  JoinSessionResult,
  LoadQuizPayload,
  LobbyEvent,
  OverrideScorePayload,
  RejoinSessionPayload,
  RejoinSessionResult,
  ResolveBuzzPayload,
  SetPictureFullscreenPayload,
  SetScoreboardVisiblePayload,
  SetThemePayload,
  SwitchRoundPayload,
  UpdatePictureModeConfigPayload,
  UpdateTimerSettingsPayload,
} from "@quiz-game/contracts";
import { useGameSessionStore } from "../stores/game-session-store.js";

/**
 * The Realtime Client Adapter from docs/18-frontend-component-architecture.md
 * §1: owns the WebSocket connection, applies incoming lobby/game events to
 * the Game Session Store, and wraps every action from
 * docs/08-api-surface.md §2 as a Promise-returning call over Socket.IO's ack
 * callback — components never touch the socket directly.
 */

const SESSIONS_NAMESPACE = "/sessions";

function applyLobbyEvent(event: LobbyEvent): void {
  const store = useGameSessionStore.getState();

  switch (event.type) {
    case "lobbyUpdated":
      store.applyLobbyState(event.lobby);
      return;
    case "sessionStatusChanged":
      store.setSessionStatus(event.status);
      return;
  }
}

function applyGameEvent(event: GameEvent): void {
  const store = useGameSessionStore.getState();

  switch (event.type) {
    case "buzzerQueueUpdated":
      store.setBuzzerQueue(event.entries);
      return;
    case "questionStateChanged":
      store.setQuestionPhase(event.phase, event.phaseDeadlineEpochMs);
      return;
    case "teamScoreUpdated":
      store.setTeamScore({
        teamId: event.teamId,
        systemPoints: event.systemPoints,
        manualPoints: event.manualPoints,
      });
      return;
    case "playerScoreUpdated":
      store.setPlayerScore({
        playerId: event.playerId,
        systemPoints: event.systemPoints,
        manualPoints: event.manualPoints,
      });
      return;
    case "questionPresented":
      store.setActiveGameMode(CLASSIC_QUIZ_GAME_MODE_ID);
      store.setQuestionPresented(event);
      return;
    case "roundCompleted":
      store.setRoundCompleted();
      return;
    case "timerSettingsChanged":
      store.setTimerSettings(event);
      return;
    case "pictureQuestionPresented":
      store.setActiveGameMode(GUESS_THE_PICTURE_GAME_MODE_ID);
      store.setPictureQuestionPresented(event);
      return;
    case "pictureRevealChanged":
      store.setPictureRevealPercent(event.revealPercent);
      return;
    case "roundChanged":
      store.setRoundChanged(event.roundIndex, event.totalRounds);
      return;
    case "pictureFullscreenChanged":
      store.setPictureFullscreen(event.enabled);
      return;
    case "themeChanged":
      store.setActiveTheme(event.theme);
      return;
    case "pictureModeConfigChanged":
      store.setPictureModeConfig(event);
      return;
    case "scoreboardVisibilityChanged":
      store.setScoreboardBroadcastVisible(event.visible);
      return;
    case "familiadaQuestionPresented":
      store.setActiveGameMode(FAMILIADA_GAME_MODE_ID);
      store.setFamiliadaQuestionPresented(event);
      return;
    case "familiadaBoardChanged":
      store.setFamiliadaBoardChanged(event);
      return;
    case "familiadaAnswerKeyRevealed":
      store.setFamiliadaAnswerKeyRevealed(event.answers);
      return;
  }
}

export function connectRealtimeClient(backendUrl: string): Socket {
  const socket = io(`${backendUrl}${SESSIONS_NAMESPACE}`, { autoConnect: true });

  socket.on("lobbyUpdated", applyLobbyEvent);
  socket.on("sessionStatusChanged", applyLobbyEvent);
  socket.on("buzzerQueueUpdated", applyGameEvent);
  socket.on("questionStateChanged", applyGameEvent);
  socket.on("teamScoreUpdated", applyGameEvent);
  socket.on("playerScoreUpdated", applyGameEvent);
  socket.on("questionPresented", applyGameEvent);
  socket.on("roundCompleted", applyGameEvent);
  socket.on("timerSettingsChanged", applyGameEvent);
  socket.on("pictureQuestionPresented", applyGameEvent);
  socket.on("pictureRevealChanged", applyGameEvent);
  socket.on("roundChanged", applyGameEvent);
  socket.on("pictureFullscreenChanged", applyGameEvent);
  socket.on("themeChanged", applyGameEvent);
  socket.on("pictureModeConfigChanged", applyGameEvent);
  socket.on("scoreboardVisibilityChanged", applyGameEvent);
  socket.on("familiadaQuestionPresented", applyGameEvent);
  socket.on("familiadaBoardChanged", applyGameEvent);
  socket.on("familiadaAnswerKeyRevealed", applyGameEvent);

  return socket;
}

function emitAction<TResult extends object>(
  socket: Socket,
  event: string,
  payload?: object,
): Promise<ActionResult<TResult>> {
  return new Promise((resolve) => {
    socket.emit(event, payload ?? {}, (result: ActionResult<TResult>) => resolve(result));
  });
}

// --- Lobby -------------------------------------------------------------

export function createSession(
  socket: Socket,
  payload: CreateSessionPayload,
): Promise<ActionResult<CreateSessionResult>> {
  return emitAction(socket, "createSession", payload);
}

export function joinSession(
  socket: Socket,
  payload: JoinSessionPayload,
): Promise<ActionResult<JoinSessionResult>> {
  return emitAction(socket, "joinSession", payload);
}

export function rejoinSession(
  socket: Socket,
  payload: RejoinSessionPayload,
): Promise<ActionResult<RejoinSessionResult>> {
  return emitAction(socket, "rejoinSession", payload);
}

export function leaveSession(socket: Socket): Promise<ActionResult> {
  return emitAction(socket, "leaveSession");
}

export function createTeam(socket: Socket, payload: CreateTeamPayload): Promise<ActionResult> {
  return emitAction(socket, "createTeam", payload);
}

export function assignTeam(socket: Socket, payload: AssignTeamPayload): Promise<ActionResult> {
  return emitAction(socket, "assignTeam", payload);
}

export function startGame(socket: Socket): Promise<ActionResult> {
  return emitAction(socket, "startGame");
}

// --- In-game -------------------------------------------------------------

export function sendBuzz(socket: Socket): Promise<ActionResult<{ arrivalRank: number }>> {
  return emitAction(socket, "buzz");
}

export function resolveBuzz(socket: Socket, payload: ResolveBuzzPayload): Promise<ActionResult> {
  return emitAction(socket, "moderator.resolveBuzz", payload);
}

export function advancePhase(socket: Socket, payload: AdvancePhasePayload): Promise<ActionResult> {
  return emitAction(socket, "moderator.advancePhase", payload);
}

export function overrideScore(
  socket: Socket,
  payload: OverrideScorePayload,
): Promise<ActionResult> {
  return emitAction(socket, "moderator.overrideScore", payload);
}

export function nextQuestion(socket: Socket): Promise<ActionResult<{ roundCompleted: boolean }>> {
  return emitAction(socket, "moderator.nextQuestion");
}

export function answerAbcd(
  socket: Socket,
  payload: AnswerAbcdPayload,
): Promise<ActionResult<{ correct: boolean }>> {
  return emitAction(socket, "answerAbcd", payload);
}

export function updateTimerSettings(
  socket: Socket,
  payload: UpdateTimerSettingsPayload,
): Promise<ActionResult> {
  return emitAction(socket, "moderator.updateTimerSettings", payload);
}

export function revealMore(socket: Socket): Promise<ActionResult<{ revealPercent: number }>> {
  return emitAction(socket, "moderator.revealMore");
}

export function switchRound(socket: Socket, payload: SwitchRoundPayload): Promise<ActionResult> {
  return emitAction(socket, "moderator.switchRound", payload);
}

export function loadQuiz(socket: Socket, payload: LoadQuizPayload): Promise<ActionResult> {
  return emitAction(socket, "moderator.loadQuiz", payload);
}

export function updatePictureModeConfig(
  socket: Socket,
  payload: UpdatePictureModeConfigPayload,
): Promise<ActionResult> {
  return emitAction(socket, "moderator.updatePictureModeConfig", payload);
}

export function setScoreboardVisible(
  socket: Socket,
  payload: SetScoreboardVisiblePayload,
): Promise<ActionResult> {
  return emitAction(socket, "moderator.setScoreboardVisible", payload);
}

export function setTheme(socket: Socket, payload: SetThemePayload): Promise<ActionResult> {
  return emitAction(socket, "moderator.setTheme", payload);
}

export function setPictureFullscreen(
  socket: Socket,
  payload: SetPictureFullscreenPayload,
): Promise<ActionResult> {
  return emitAction(socket, "moderator.setPictureFullscreen", payload);
}

// --- Familiada -----------------------------------------------------------

export function familiadaResolveBuzz(
  socket: Socket,
  payload: FamiliadaResolveBuzzPayload,
): Promise<ActionResult<{ correct: boolean }>> {
  return emitAction(socket, "moderator.familiadaResolveBuzz", payload);
}

export function familiadaReveal(
  socket: Socket,
  payload: FamiliadaRevealPayload,
): Promise<ActionResult<{ allRevealed: boolean }>> {
  return emitAction(socket, "moderator.familiadaReveal", payload);
}

export function familiadaStrike(
  socket: Socket,
): Promise<ActionResult<{ strikes: number; stealOpened: boolean }>> {
  return emitAction(socket, "moderator.familiadaStrike");
}

export function familiadaSteal(
  socket: Socket,
  payload: FamiliadaStealPayload,
): Promise<ActionResult<{ correct: boolean }>> {
  return emitAction(socket, "moderator.familiadaSteal", payload);
}

/** Turns over the slots nobody reached, once the question is decided. Awards nothing. */
export function familiadaRevealRemaining(
  socket: Socket,
): Promise<ActionResult<{ revealedAll: boolean }>> {
  return emitAction(socket, "moderator.familiadaRevealRemaining");
}
