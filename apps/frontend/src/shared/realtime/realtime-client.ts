import { io, type Socket } from "socket.io-client";
import type { GameEvent } from "@quiz-game/contracts";
import { useGameSessionStore } from "../stores/game-session-store.js";

/**
 * The Realtime Client Adapter from docs/18-frontend-component-architecture.md
 * §1: owns the WebSocket connection and translates incoming GameEvents into
 * Game Session Store writes. Components never touch the socket directly.
 */

const SESSIONS_NAMESPACE = "/sessions";

export function applyGameEvent(event: GameEvent): void {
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

  socket.on("buzzerQueueUpdated", applyGameEvent);
  socket.on("questionStateChanged", applyGameEvent);
  socket.on("teamScoreUpdated", applyGameEvent);

  return socket;
}

export function sendBuzz(socket: Socket): void {
  socket.emit("buzz");
}
