import {
  ConnectedSocket,
  MessageBody,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
  WsException,
} from "@nestjs/websockets";
import { Logger } from "@nestjs/common";
import { ZodError } from "zod";
import type { Server, Socket } from "socket.io";
import {
  ERROR_CODES,
  assignTeamPayloadSchema,
  createSessionPayloadSchema,
  createTeamPayloadSchema,
  joinSessionPayloadSchema,
  type AssignTeamPayload,
  type BuzzerQueueUpdatedEvent,
  type CreateSessionPayload,
  type CreateSessionResult,
  type CreateTeamPayload,
  type JoinSessionPayload,
  type JoinSessionResult,
  type LobbyActionResult,
  type LobbyEvent,
} from "@quiz-game/contracts";
import { GameSessionRegistry, GameSession } from "./game-session-registry.js";
import { SessionLifecycleService } from "./session-lifecycle.service.js";

interface AuthenticatedPlayerSocketData {
  sessionCode?: string;
  playerId?: string;
  playerDisplayName?: string;
}

type AuthenticatedPlayerSocket = Socket<
  Record<string, never>,
  Record<string, never>,
  Record<string, never>,
  AuthenticatedPlayerSocketData
>;

/**
 * Realtime edge for the Game Session Engine
 * (docs/c4/02-containers.md — "Realtime channel"). Lobby handlers below are
 * thin adapters over SessionLifecycleService — see
 * docs/08-api-surface.md §2 for the event catalog this implements.
 */
// Socket.IO's transport negotiation (an XHR polling request before the
// upgrade to a WebSocket) is subject to CORS independently of the HTTP
// server's own app.enableCors() in main.ts — see docs/11-deployment.md §3.
@WebSocketGateway({ namespace: "/sessions", cors: { origin: true } })
export class SessionGateway implements OnGatewayDisconnect<AuthenticatedPlayerSocket> {
  @WebSocketServer()
  private readonly server!: Server;

  private readonly logger = new Logger(SessionGateway.name);

  public constructor(
    private readonly sessionRegistry: GameSessionRegistry,
    private readonly sessionLifecycle: SessionLifecycleService,
  ) {}

  public handleDisconnect(socket: AuthenticatedPlayerSocket): void {
    const { sessionCode, playerId } = socket.data;

    if (sessionCode === undefined || playerId === undefined) {
      return;
    }

    if (!this.sessionRegistry.hasSession(sessionCode)) {
      return;
    }

    const session = this.sessionRegistry.getByCode(sessionCode);
    session.connectedPlayerCount = Math.max(0, session.connectedPlayerCount - 1);
    session.recordActivity(Date.now());

    if (session.lobby.hasPlayer(playerId)) {
      session.lobby.setPlayerConnectionState(playerId, "disconnected");
      this.broadcastLobbyUpdated(session);
    }
  }

  @SubscribeMessage("createSession")
  public handleCreateSession(
    @MessageBody() rawPayload: unknown,
    @ConnectedSocket() socket: AuthenticatedPlayerSocket,
  ): LobbyActionResult<CreateSessionResult> {
    return this.runLobbyAction(() => {
      const payload: CreateSessionPayload = createSessionPayloadSchema.parse(rawPayload);
      const { session, moderatorPlayerId } = this.sessionLifecycle.createSession(
        payload.displayName,
      );

      this.attachSocketToSession(socket, session, moderatorPlayerId, payload.displayName);

      return {
        sessionCode: session.sessionCode,
        playerId: moderatorPlayerId,
        lobby: session.lobby.toLobbyState(session.sessionCode),
      };
    });
  }

  @SubscribeMessage("joinSession")
  public handleJoinSession(
    @MessageBody() rawPayload: unknown,
    @ConnectedSocket() socket: AuthenticatedPlayerSocket,
  ): LobbyActionResult<JoinSessionResult> {
    return this.runLobbyAction(() => {
      const payload: JoinSessionPayload = joinSessionPayloadSchema.parse(rawPayload);
      const { session, playerId } = this.sessionLifecycle.joinSession(
        payload.sessionCode,
        payload.displayName,
      );

      this.attachSocketToSession(socket, session, playerId, payload.displayName);
      this.broadcastLobbyUpdated(session);

      return { playerId, lobby: session.lobby.toLobbyState(session.sessionCode) };
    });
  }

  @SubscribeMessage("createTeam")
  public handleCreateTeam(
    @MessageBody() rawPayload: unknown,
    @ConnectedSocket() socket: AuthenticatedPlayerSocket,
  ): LobbyActionResult {
    return this.runLobbyAction(() => {
      const payload: CreateTeamPayload = createTeamPayloadSchema.parse(rawPayload);
      const session = this.requireSession(socket);

      this.sessionLifecycle.createTeam(session, this.requirePlayerId(socket), payload.teamName);
      this.broadcastLobbyUpdated(session);

      return {};
    });
  }

  @SubscribeMessage("assignTeam")
  public handleAssignTeam(
    @MessageBody() rawPayload: unknown,
    @ConnectedSocket() socket: AuthenticatedPlayerSocket,
  ): LobbyActionResult {
    return this.runLobbyAction(() => {
      const payload: AssignTeamPayload = assignTeamPayloadSchema.parse(rawPayload);
      const session = this.requireSession(socket);

      this.sessionLifecycle.assignTeam(
        session,
        this.requirePlayerId(socket),
        payload.playerId,
        payload.teamId,
      );
      this.broadcastLobbyUpdated(session);

      return {};
    });
  }

  @SubscribeMessage("startGame")
  public handleStartGame(@ConnectedSocket() socket: AuthenticatedPlayerSocket): LobbyActionResult {
    return this.runLobbyAction(() => {
      const session = this.requireSession(socket);

      this.sessionLifecycle.startGame(session, this.requirePlayerId(socket));
      this.broadcastLobbyEvent(session, {
        type: "sessionStatusChanged",
        sessionCode: session.sessionCode,
        status: "active",
      });

      return {};
    });
  }

  @SubscribeMessage("buzz")
  public handleBuzz(@ConnectedSocket() socket: AuthenticatedPlayerSocket): void {
    const session = this.requireSession(socket);
    const playerId = this.requirePlayerId(socket);
    const playerDisplayName = socket.data.playerDisplayName ?? playerId;

    session.recordActivity(Date.now());
    const result = session.buzzerQueue.register(playerId, playerDisplayName, Date.now());

    if (result.outcome === "alreadyRegistered") {
      throw new WsException(ERROR_CODES.PLAYER_ALREADY_REGISTERED);
    }

    this.broadcastBuzzerQueue(session);
  }

  private attachSocketToSession(
    socket: AuthenticatedPlayerSocket,
    session: GameSession,
    playerId: string,
    playerDisplayName: string,
  ): void {
    socket.data.sessionCode = session.sessionCode;
    socket.data.playerId = playerId;
    socket.data.playerDisplayName = playerDisplayName;

    void socket.join(session.realtimeRoomName);
    session.connectedPlayerCount += 1;
    session.recordActivity(Date.now());
  }

  private requireSession(socket: AuthenticatedPlayerSocket): GameSession {
    if (socket.data.sessionCode === undefined) {
      throw new WsException(ERROR_CODES.UNKNOWN_SESSION);
    }

    return this.sessionRegistry.getByCode(socket.data.sessionCode);
  }

  private requirePlayerId(socket: AuthenticatedPlayerSocket): string {
    if (socket.data.playerId === undefined) {
      throw new WsException(ERROR_CODES.UNKNOWN_PLAYER);
    }

    return socket.data.playerId;
  }

  private broadcastLobbyUpdated(session: GameSession): void {
    this.broadcastLobbyEvent(session, {
      type: "lobbyUpdated",
      lobby: session.lobby.toLobbyState(session.sessionCode),
    });
  }

  private broadcastLobbyEvent(session: GameSession, event: LobbyEvent): void {
    this.server.to(session.realtimeRoomName).emit(event.type, event);
  }

  private broadcastBuzzerQueue(session: GameSession): void {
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

  /**
   * Wraps a lobby action so every failure — a Zod validation error, a
   * thrown domain error with an ErrorCode, or anything unexpected — reaches
   * the caller as a typed LobbyActionResult ack instead of an unhandled
   * exception (which would leave the client's ack callback hanging). See
   * packages/contracts/src/lobby.ts for why lobby actions use this pattern
   * rather than WsException.
   */
  private runLobbyAction<TData extends object>(action: () => TData): LobbyActionResult<TData> {
    try {
      return { ok: true, ...action() };
    } catch (error) {
      if (error instanceof ZodError) {
        return {
          ok: false,
          code: ERROR_CODES.INVALID_PAYLOAD,
          message: error.issues[0]?.message ?? "Invalid request.",
        };
      }

      const code = this.extractErrorCode(error);
      const message = error instanceof Error ? error.message : "Unexpected error.";

      if (code === undefined) {
        this.logger.error(message, error instanceof Error ? error.stack : undefined);
      }

      return { ok: false, code: code ?? "UNEXPECTED_ERROR", message };
    }
  }

  private extractErrorCode(error: unknown): string | undefined {
    if (error !== null && typeof error === "object" && "code" in error) {
      const { code } = error as { code: unknown };
      return typeof code === "string" ? code : undefined;
    }

    return undefined;
  }
}
