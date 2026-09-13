import {
  ConnectedSocket,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
  WsException,
} from "@nestjs/websockets";
import type { Server, Socket } from "socket.io";
import { ERROR_CODES, type BuzzerQueueUpdatedEvent } from "@quiz-game/contracts";
import { GameSessionRegistry } from "./game-session-registry.js";

interface AuthenticatedPlayerSocketData {
  readonly sessionCode: string;
  readonly playerId: string;
  readonly playerDisplayName: string;
}

type AuthenticatedPlayerSocket = Socket<
  Record<string, never>,
  Record<string, never>,
  Record<string, never>,
  AuthenticatedPlayerSocketData
>;

/**
 * Realtime edge for the Game Session Engine
 * (docs/c4/02-containers.md — "Realtime channel").
 * Translates WebSocket messages into calls against the session's domain
 * objects and broadcasts the resulting state to the session's Socket.IO room.
 */
@WebSocketGateway({ namespace: "/sessions" })
export class SessionGateway implements OnGatewayDisconnect<AuthenticatedPlayerSocket> {
  @WebSocketServer()
  private readonly server!: Server;

  public constructor(private readonly sessionRegistry: GameSessionRegistry) {}

  public handleConnection(socket: AuthenticatedPlayerSocket): void {
    const session = this.sessionRegistry.getByCode(socket.data.sessionCode);
    session.connectedPlayerCount += 1;
    session.recordActivity(Date.now());
  }

  // Marks the session idle-eligible for docs/17-session-lifecycle-and-capacity.md's
  // reaping sweep; per-player reconnection handling (docs/07) is a separate,
  // not-yet-implemented concern layered on top of this count.
  public handleDisconnect(socket: AuthenticatedPlayerSocket): void {
    const session = this.sessionRegistry.getByCode(socket.data.sessionCode);
    session.connectedPlayerCount = Math.max(0, session.connectedPlayerCount - 1);
    session.recordActivity(Date.now());
  }

  @SubscribeMessage("buzz")
  public handleBuzz(@ConnectedSocket() socket: AuthenticatedPlayerSocket): void {
    const { sessionCode, playerId, playerDisplayName } = socket.data;
    const session = this.sessionRegistry.getByCode(sessionCode);
    session.recordActivity(Date.now());
    const result = session.buzzerQueue.register(playerId, playerDisplayName, Date.now());

    if (result.outcome === "alreadyRegistered") {
      throw new WsException(ERROR_CODES.PLAYER_ALREADY_REGISTERED);
    }

    this.broadcastBuzzerQueue(session);
  }

  private broadcastBuzzerQueue(session: ReturnType<GameSessionRegistry["getByCode"]>): void {
    const event: BuzzerQueueUpdatedEvent = {
      type: "buzzerQueueUpdated",
      sessionCode: session.sessionCode,
      entries: session.buzzerQueue.toSnapshot().map((entry) => ({
        playerId: entry.playerId,
        playerDisplayName: entry.playerDisplayName,
        arrivalRank: entry.arrivalRank,
        receivedAtEpochMs: entry.receivedAt,
      })),
    };

    this.server.to(session.realtimeRoomName).emit("buzzerQueueUpdated", event);
  }
}
