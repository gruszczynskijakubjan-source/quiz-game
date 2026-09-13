import { io, type Socket } from "socket.io-client";
import type {
  AssignTeamPayload,
  CreateSessionPayload,
  CreateSessionResult,
  CreateTeamPayload,
  GameEvent,
  JoinSessionPayload,
  JoinSessionResult,
  LobbyActionResult,
  LobbyEvent,
} from "@quiz-game/contracts";
import { useGameSessionStore } from "../stores/game-session-store.js";

/**
 * The Realtime Client Adapter from docs/18-frontend-component-architecture.md
 * §1: owns the WebSocket connection, applies incoming lobby/game events to
 * the Game Session Store, and wraps the lobby actions from
 * docs/08-api-surface.md §2 as Promise-returning calls over Socket.IO's ack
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
      store.setQuestionPhase(event.phase);
      return;
    case "teamScoreUpdated":
      store.setTeamScore({
        teamId: event.teamId,
        systemPoints: event.systemPoints,
        manualPoints: event.manualPoints,
      });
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

  return socket;
}

function emitLobbyAction<TResult extends object>(
  socket: Socket,
  event: string,
  payload?: object,
): Promise<LobbyActionResult<TResult>> {
  return new Promise((resolve) => {
    socket.emit(event, payload ?? {}, (result: LobbyActionResult<TResult>) => resolve(result));
  });
}

export function createSession(
  socket: Socket,
  payload: CreateSessionPayload,
): Promise<LobbyActionResult<CreateSessionResult>> {
  return emitLobbyAction(socket, "createSession", payload);
}

export function joinSession(
  socket: Socket,
  payload: JoinSessionPayload,
): Promise<LobbyActionResult<JoinSessionResult>> {
  return emitLobbyAction(socket, "joinSession", payload);
}

export function createTeam(socket: Socket, payload: CreateTeamPayload): Promise<LobbyActionResult> {
  return emitLobbyAction(socket, "createTeam", payload);
}

export function assignTeam(socket: Socket, payload: AssignTeamPayload): Promise<LobbyActionResult> {
  return emitLobbyAction(socket, "assignTeam", payload);
}

export function startGame(socket: Socket): Promise<LobbyActionResult> {
  return emitLobbyAction(socket, "startGame");
}

export function sendBuzz(socket: Socket): void {
  socket.emit("buzz");
}
