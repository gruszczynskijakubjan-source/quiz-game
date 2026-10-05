import type { Socket } from "socket.io-client";
import { assignTeam, createTeam } from "../../shared/realtime/realtime-client.js";
import { useGameSessionStore } from "../../shared/stores/game-session-store.js";
import { AUTO_JOIN_NAME_QUERY_PARAM, JOIN_QUERY_PARAM } from "../../app/join-link.js";

export interface TestPlayer {
  readonly name: string;
  readonly teamName: string;
}

const WINDOW_WIDTH = 460;
const WINDOW_HEIGHT = 860;
const WINDOW_GAP = 20;
/** Long enough for both windows to load and join; after that the watcher gives up quietly. */
const ASSIGN_TIMEOUT_MS = 60_000;

/**
 * Opens one empty window per test player, side by side. It has to happen
 * straight in the click handler: browsers only let a page open windows
 * while the click that asked for them is fresh, and creating the session
 * first would use that up. The windows get their address later, in
 * sendPlayerWindowsToSession. A blocked window comes back as null.
 */
export function openBlankPlayerWindows(count: number): Array<Window | null> {
  return Array.from({ length: count }, (_, index) => {
    const left = window.screenX + window.outerWidth - (count - index) * (WINDOW_WIDTH + WINDOW_GAP);
    return window.open(
      "about:blank",
      `quiz-test-player-${index + 1}`,
      `popup,width=${WINDOW_WIDTH},height=${WINDOW_HEIGHT},left=${Math.max(0, left)},top=${window.screenY}`,
    );
  });
}

export function closePlayerWindows(windows: ReadonlyArray<Window | null>): void {
  windows.forEach((playerWindow) => playerWindow?.close());
}

/**
 * Points each window at the join link with the player's name on it, so it
 * joins by itself (CreateOrJoinPanel reads both off the URL). Each window
 * is its own browsing context with its own sessionStorage, so the three
 * identities never collide.
 */
export function sendPlayerWindowsToSession(
  windows: ReadonlyArray<Window | null>,
  sessionCode: string,
  players: ReadonlyArray<TestPlayer>,
): void {
  windows.forEach((playerWindow, index) => {
    const player = players[index];
    if (playerWindow === null || player === undefined) {
      return;
    }

    const url = new URL(window.location.pathname, window.location.origin);
    url.searchParams.set(JOIN_QUERY_PARAM, sessionCode);
    url.searchParams.set(AUTO_JOIN_NAME_QUERY_PARAM, player.name);
    playerWindow.location.href = url.toString();
  });
}

/** Creates one team per distinct team name the test players use. */
export async function createTestTeams(
  socket: Socket,
  players: ReadonlyArray<TestPlayer>,
): Promise<void> {
  for (const teamName of new Set(players.map((player) => player.teamName))) {
    await createTeam(socket, { teamName });
  }
}

/**
 * Watches the lobby from the moderator's side and puts each test player
 * into their team as soon as they show up — only the moderator may assign
 * teams. Stops once everyone is placed, or after a minute.
 */
export function assignTestPlayersOnArrival(
  socket: Socket,
  players: ReadonlyArray<TestPlayer>,
): void {
  const pending = new Map(players.map((player) => [player.name, player.teamName]));

  function assignArrivals(): void {
    const { players: lobbyPlayers, teams } = useGameSessionStore.getState();

    for (const lobbyPlayer of lobbyPlayers) {
      const teamName = pending.get(lobbyPlayer.displayName);
      const team = teams.find((candidate) => candidate.teamName === teamName);

      if (team !== undefined) {
        pending.delete(lobbyPlayer.displayName);
        void assignTeam(socket, { playerId: lobbyPlayer.playerId, teamId: team.teamId });
      }
    }

    if (pending.size === 0) {
      stop();
    }
  }

  const unsubscribe = useGameSessionStore.subscribe(assignArrivals);
  const timeoutId = window.setTimeout(() => stop(), ASSIGN_TIMEOUT_MS);

  function stop(): void {
    unsubscribe();
    window.clearTimeout(timeoutId);
  }

  assignArrivals();
}
