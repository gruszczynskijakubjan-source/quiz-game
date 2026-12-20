import {
  ConnectedSocket,
  MessageBody,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from "@nestjs/websockets";
import { Inject, Logger } from "@nestjs/common";
import { ZodError } from "zod";
import type { Server, Socket } from "socket.io";
import {
  classicQuizModeConfigSchema,
  ERROR_CODES,
  FAMILIADA_GAME_MODE_ID,
  GUESS_THE_PICTURE_GAME_MODE_ID,
  GUESS_THE_MUSIC_GAME_MODE_ID,
  musicPlaybackActionSchema,
  type RejoinedMusicQuestion,
  assignTeamPayloadSchema,
  advancePhasePayloadSchema,
  answerAbcdPayloadSchema,
  createSessionPayloadSchema,
  createTeamPayloadSchema,
  familiadaResolveBuzzPayloadSchema,
  familiadaRevealPayloadSchema,
  familiadaStealPayloadSchema,
  findBuiltInTheme,
  joinSessionPayloadSchema,
  kickPlayerPayloadSchema,
  setModeratorCountdownPayloadSchema,
  peekSessionPayloadSchema,
  loadQuizPayloadSchema,
  overrideScorePayloadSchema,
  rejoinSessionPayloadSchema,
  resolveBuzzPayloadSchema,
  setPictureFullscreenPayloadSchema,
  setScoreboardVisiblePayloadSchema,
  setThemePayloadSchema,
  switchRoundPayloadSchema,
  updatePictureModeConfigPayloadSchema,
  updateTimerSettingsPayloadSchema,
  type ActionResult,
  type AdvancePhasePayload,
  type AnswerAbcdPayload,
  type AssignTeamPayload,
  type BuzzerQueueUpdatedEvent,
  type ClassicQuizAnswerKey,
  type ClassicQuizModeConfig,
  type CreateSessionPayload,
  type CreateSessionResult,
  type CreateTeamPayload,
  type FamiliadaResolveBuzzPayload,
  type FamiliadaRevealPayload,
  type FamiliadaStealPayload,
  type GameEvent,
  type JoinSessionPayload,
  type JoinSessionResult,
  type KickPlayerPayload,
  type PlayerKickedEvent,
  type SetModeratorCountdownPayload,
  type PeekSessionPayload,
  type PeekSessionResult,
  type LobbyEvent,
  type OverrideScorePayload,
  type QuestionPhase,
  type RejoinedFamiliadaQuestion,
  type RejoinedPictureQuestion,
  type RejoinedQuestion,
  type LoadQuizPayload,
  type RejoinSessionPayload,
  type RejoinSessionResult,
  type ResolveBuzzPayload,
  type SetPictureFullscreenPayload,
  type SetScoreboardVisiblePayload,
  type SetThemePayload,
  type SwitchRoundPayload,
  type UpdatePictureModeConfigPayload,
  type UpdateTimerSettingsPayload,
} from "@quiz-game/contracts";
import { GameSessionRegistry, GameSession } from "./game-session-registry.js";
import { SessionLifecycleService, moderatorSecretMatches } from "./session-lifecycle.service.js";
import {
  RoundOrchestratorService,
  type PresentedQuestionView,
} from "./round-orchestrator.service.js";
import {
  PictureRevealOrchestratorService,
  type PresentedPictureQuestionView,
} from "./picture-reveal-orchestrator.service.js";
import {
  FamiliadaOrchestratorService,
  type PresentedFamiliadaQuestionView,
} from "./familiada-orchestrator.service.js";
import {
  MusicPlaybackOrchestratorService,
  type PresentedMusicQuestionView,
} from "./music-playback-orchestrator.service.js";
import { TimeoutSchedulerService } from "./timeout-scheduler.service.js";
import type { PlayerScore } from "../domain/score-board.js";
import { QuestionStateMachine } from "../domain/question-state-machine.js";

const BASE_POINT = 1;
const FIRST_BUZZ_BONUS = 1;
const FIRST_ROUND_INDEX = 0;

class NotModeratorError extends Error {
  public readonly code: string = ERROR_CODES.UNAUTHORIZED_MODERATOR_ACTION;

  public constructor() {
    super("Only the session's moderator may perform this action.");
  }
}

/** What a wrong spoken (buzz-in) answer costs the player, and with it their team. */
const WRONG_OPEN_ANSWER_PENALTY = 1;

class AbcdNotOpenError extends Error {
  public readonly code: string = ERROR_CODES.ABCD_NOT_OPEN;

  public constructor() {
    super("The ABCD phase is not currently open for this question.");
  }
}

class NoActiveQuestionError extends Error {
  public readonly code: string = ERROR_CODES.NO_ACTIVE_QUESTION;

  public constructor() {
    super("There is no active question to act on.");
  }
}

class InvalidRoundIndexError extends Error {
  public readonly code: string = ERROR_CODES.ROUND_INDEX_OUT_OF_BOUNDS;

  public constructor(roundIndex: number) {
    super(`Round index ${roundIndex} is out of bounds for this session's quiz.`);
  }
}

class UnknownThemeError extends Error {
  public readonly code: string = ERROR_CODES.UNKNOWN_THEME;

  public constructor(themeId: string) {
    super(`"${themeId}" is not one of the built-in themes.`);
  }
}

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
 * Realtime edge for the Game Session Engine (docs/c4/02-containers.md —
 * "Realtime channel"). Every handler is a thin adapter over
 * SessionLifecycleService / RoundOrchestratorService / TimeoutSchedulerService
 * / the domain models on GameSession — no business rule is decided in this
 * class itself. See docs/08-api-surface.md §2 for the event catalog this
 * implements.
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
    @Inject(GameSessionRegistry) private readonly sessionRegistry: GameSessionRegistry,
    @Inject(SessionLifecycleService) private readonly sessionLifecycle: SessionLifecycleService,
    @Inject(RoundOrchestratorService) private readonly roundOrchestrator: RoundOrchestratorService,
    @Inject(PictureRevealOrchestratorService)
    private readonly pictureOrchestrator: PictureRevealOrchestratorService,
    @Inject(FamiliadaOrchestratorService)
    private readonly familiadaOrchestrator: FamiliadaOrchestratorService,
    @Inject(TimeoutSchedulerService) private readonly timeoutScheduler: TimeoutSchedulerService,
    @Inject(MusicPlaybackOrchestratorService)
    private readonly musicOrchestrator: MusicPlaybackOrchestratorService,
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

  // --- Lobby ---------------------------------------------------------

  @SubscribeMessage("createSession")
  public handleCreateSession(
    @MessageBody() rawPayload: unknown,
    @ConnectedSocket() socket: AuthenticatedPlayerSocket,
  ): ActionResult<CreateSessionResult> {
    return this.runAction(() => {
      const payload: CreateSessionPayload = createSessionPayloadSchema.parse(rawPayload);
      const { session, moderatorPlayerId } = this.sessionLifecycle.createSession(
        payload.displayName,
        payload.quiz,
        payload.theme,
      );

      this.attachSocketToSession(socket, session, moderatorPlayerId, payload.displayName);

      return {
        sessionCode: session.sessionCode,
        playerId: moderatorPlayerId,
        lobby: session.lobby.toLobbyState(session.sessionCode),
        theme: session.theme,
        moderatorSecret: session.moderatorSecret,
      };
    });
  }

  @SubscribeMessage("joinSession")
  public handleJoinSession(
    @MessageBody() rawPayload: unknown,
    @ConnectedSocket() socket: AuthenticatedPlayerSocket,
  ): ActionResult<JoinSessionResult> {
    return this.runAction(() => {
      const payload: JoinSessionPayload = joinSessionPayloadSchema.parse(rawPayload);
      const { session, playerId } = this.sessionLifecycle.joinSession(
        payload.sessionCode,
        payload.displayName,
        payload.asObserver,
      );

      const seatedName = session.lobby.getPlayer(playerId)?.displayName ?? payload.displayName;
      this.attachSocketToSession(socket, session, playerId, seatedName);
      this.broadcastLobbyUpdated(session);

      return {
        playerId,
        lobby: session.lobby.toLobbyState(session.sessionCode),
        theme: session.theme,
        opensWithFamiliada: this.opensWithFamiliada(session),
      };
    });
  }

  /**
   * The theme a session will be played in, for the join form to wear
   * before anyone has joined. Reveals nothing beyond what joining would.
   */
  @SubscribeMessage("peekSession")
  public handlePeekSession(@MessageBody() rawPayload: unknown): ActionResult<PeekSessionResult> {
    return this.runAction(() => {
      const payload: PeekSessionPayload = peekSessionPayloadSchema.parse(rawPayload);
      const session = this.sessionRegistry.getByCode(payload.sessionCode.toUpperCase());

      return { theme: session.theme, opensWithFamiliada: this.opensWithFamiliada(session) };
    });
  }

  private opensWithFamiliada(session: GameSession): boolean {
    const round = session.activeRound ?? session.customQuiz?.rounds[session.currentRoundIndex];
    return round?.gameModeId === FAMILIADA_GAME_MODE_ID;
  }

  @SubscribeMessage("rejoinSession")
  public handleRejoinSession(
    @MessageBody() rawPayload: unknown,
    @ConnectedSocket() socket: AuthenticatedPlayerSocket,
  ): ActionResult<RejoinSessionResult> {
    return this.runAction(() => {
      const payload: RejoinSessionPayload = rejoinSessionPayloadSchema.parse(rawPayload);
      const session = this.sessionRegistry.getByCode(payload.sessionCode);
      const player = session.lobby.getPlayer(this.resolveRejoiningPlayerId(session, payload));

      if (player === undefined) {
        throw Object.assign(new Error("No such player in this session."), {
          code: ERROR_CODES.UNKNOWN_PLAYER,
        });
      }

      this.attachSocketToSession(socket, session, player.playerId, player.displayName);
      session.lobby.setPlayerConnectionState(player.playerId, "connected");
      this.broadcastLobbyUpdated(session);

      const isPicture = this.isPictureRound(session);
      const isFamiliada = this.isFamiliadaRound(session);
      const isMusic = this.isMusicRound(session);
      const isClassic = !isPicture && !isFamiliada && !isMusic;
      const buzzerQueueSnapshot = this.buzzerQueueSnapshot(session);
      const currentQuestion = isClassic
        ? this.buildRejoinedQuestion(session, buzzerQueueSnapshot)
        : null;
      const currentMusicQuestion = isMusic
        ? this.buildRejoinedMusicQuestion(session, buzzerQueueSnapshot, player.role === "moderator")
        : null;
      const currentPictureQuestion = isPicture
        ? this.buildRejoinedPictureQuestion(session, buzzerQueueSnapshot)
        : null;
      const currentFamiliadaQuestion = isFamiliada
        ? this.buildRejoinedFamiliadaQuestion(
            session,
            buzzerQueueSnapshot,
            player.role === "moderator",
          )
        : null;

      const lobby = session.lobby.toLobbyState(session.sessionCode);
      const teamScores = lobby.teams.map((team) => {
        const total = session.scoreBoard.teamTotal(session.lobby.memberIdsOfTeam(team.teamId));
        return {
          teamId: team.teamId,
          systemPoints: total.systemPoints,
          manualPoints: total.manualPoints,
        };
      });

      return {
        playerId: player.playerId,
        displayName: player.displayName,
        role: player.role,
        lobby,
        theme: session.theme,
        timerSettings: isClassic
          ? this.roundOrchestrator.currentTimerSettings(session)
          : classicQuizModeConfigSchema.parse({}),
        currentQuestion,
        currentPictureQuestion,
        currentFamiliadaQuestion,
        currentMusicQuestion,
        roundCompleted: session.roundCompleted,
        playerScores: session.scoreBoard.snapshot(),
        teamScores,
        currentRoundIndex: session.currentRoundIndex,
        totalRounds: session.customQuiz?.rounds.length ?? 1,
        scoreboardVisible: session.scoreboardBroadcastVisible,
        moderatorCountdown: this.runningModeratorCountdown(session),
        moderatorSecret: player.role === "moderator" ? session.moderatorSecret : null,
        moderatorAnswerText: player.role === "moderator" ? this.moderatorAnswerText(session) : null,
        rejectedPlayerIds: [...session.buzzerQueue.rejectedPlayerIds],
        serverNowEpochMs: Date.now(),
        revealedAnswer: this.revealedAnswer(session),
        ownAbcdAnswerIndex: session.abcdAnswers.get(player.playerId) ?? null,
        moderatorAbcdAnswers:
          player.role === "moderator" && isClassic ? this.abcdAnswersSummary(session) : null,
      };
    });
  }

  /**
   * Which seat a rejoin is for. A moderator code that matches puts the
   * caller in the moderator's seat; one that does not is refused outright
   * rather than falling back to the playerId, so a wrong code is reported
   * as exactly that.
   */
  private resolveRejoiningPlayerId(session: GameSession, payload: RejoinSessionPayload): string {
    if (payload.moderatorSecret !== undefined) {
      if (!moderatorSecretMatches(session.moderatorSecret, payload.moderatorSecret)) {
        throw Object.assign(new Error("That moderator code does not match this session."), {
          code: ERROR_CODES.WRONG_MODERATOR_SECRET,
        });
      }

      const moderator = session.lobby
        .toLobbyState(session.sessionCode)
        .players.find((entry) => entry.role === "moderator");

      if (moderator !== undefined) {
        return moderator.playerId;
      }
    }

    return payload.playerId ?? "";
  }

  @SubscribeMessage("leaveSession")
  public handleLeaveSession(@ConnectedSocket() socket: AuthenticatedPlayerSocket): ActionResult {
    return this.runAction(() => {
      const { sessionCode, playerId } = socket.data;

      if (sessionCode === undefined || playerId === undefined) {
        return {};
      }

      if (this.sessionRegistry.hasSession(sessionCode)) {
        const session = this.sessionRegistry.getByCode(sessionCode);
        session.connectedPlayerCount = Math.max(0, session.connectedPlayerCount - 1);
        session.recordActivity(Date.now());

        if (session.lobby.hasPlayer(playerId)) {
          session.lobby.setPlayerConnectionState(playerId, "disconnected");
          this.broadcastLobbyUpdated(session);
        }

        void socket.leave(session.realtimeRoomName);
      }

      // Clears this socket's identity so a fresh createSession/joinSession
      // right after (docs/00-assumptions.md §3.2 — "start a new game from
      // the lobby, even with one already active") isn't accidentally
      // treated as still belonging to the session just left.
      delete socket.data.sessionCode;
      delete socket.data.playerId;
      delete socket.data.playerDisplayName;

      return {};
    });
  }

  @SubscribeMessage("createTeam")
  public handleCreateTeam(
    @MessageBody() rawPayload: unknown,
    @ConnectedSocket() socket: AuthenticatedPlayerSocket,
  ): ActionResult {
    return this.runAction(() => {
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
  ): ActionResult {
    return this.runAction(() => {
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

  /**
   * Takes someone out of the session. Their own screen is told so it can
   * go back to the join form; everyone else just sees the roster without
   * them.
   */
  @SubscribeMessage("moderator.kickPlayer")
  public handleKickPlayer(
    @MessageBody() rawPayload: unknown,
    @ConnectedSocket() socket: AuthenticatedPlayerSocket,
  ): ActionResult {
    return this.runAction(() => {
      const payload: KickPlayerPayload = kickPlayerPayloadSchema.parse(rawPayload);
      const session = this.requireSession(socket);

      this.sessionLifecycle.kickPlayer(session, this.requirePlayerId(socket), payload.playerId);

      // A Familiada face-off must not end up handing the board to someone
      // who is no longer in the game.
      if (session.familiadaFaceoffLeader?.playerId === payload.playerId) {
        session.familiadaFaceoffLeader = null;
      }
      if (session.familiadaCurrentAnswererPlayerId === payload.playerId) {
        session.familiadaCurrentAnswererPlayerId = null;
      }
      if (this.isFamiliadaRound(session)) {
        this.broadcastFamiliadaBoardChanged(session);
      }

      const playerRoomName = this.playerRoomName(session, payload.playerId);
      const kicked: PlayerKickedEvent = {
        type: "playerKicked",
        sessionCode: session.sessionCode,
        playerId: payload.playerId,
      };
      this.server.to(playerRoomName).emit(kicked.type, kicked);
      this.server.in(playerRoomName).socketsLeave([session.realtimeRoomName, playerRoomName]);
      this.broadcastLobbyUpdated(session);

      return {};
    });
  }

  @SubscribeMessage("startGame")
  public handleStartGame(@ConnectedSocket() socket: AuthenticatedPlayerSocket): ActionResult {
    return this.runAction(() => {
      const session = this.requireSession(socket);

      this.sessionLifecycle.startGame(session, this.requirePlayerId(socket));
      this.broadcastLobbyEvent(session, {
        type: "sessionStatusChanged",
        sessionCode: session.sessionCode,
        status: "active",
      });

      this.presentFirstQuestionOfRound(session);

      return {};
    });
  }

  // --- In-game ---------------------------------------------------------

  @SubscribeMessage("buzz")
  public handleBuzz(@ConnectedSocket() socket: AuthenticatedPlayerSocket): ActionResult {
    return this.runAction(() => {
      const session = this.requireSession(socket);
      const playerId = this.requirePlayerId(socket);
      const playerDisplayName = socket.data.playerDisplayName ?? playerId;

      // Enforced here and not just hidden in the UI: an observer's client
      // can emit "buzz" whatever its own screen shows.
      if (session.lobby.getPlayer(playerId)?.role === "observer") {
        throw Object.assign(new Error("Observers watch; they do not buzz in."), {
          code: ERROR_CODES.OBSERVER_CANNOT_PLAY,
        });
      }

      session.recordActivity(Date.now());
      const result = session.buzzerQueue.register(playerId, playerDisplayName, Date.now());

      if (result.outcome === "alreadyRegistered") {
        throw Object.assign(new Error("You already buzzed in for this question."), {
          code: ERROR_CODES.PLAYER_ALREADY_REGISTERED,
        });
      }

      // The buzz-in auto-advance timer exists only to rescue a question
      // nobody responds to — once someone has, the moderator is reviewing
      // them and no automatic clock should skip past that.
      this.pauseQuestionClocks(session);

      this.broadcastBuzzerQueue(session);
      return { arrivalRank: result.arrivalRank };
    });
  }

  @SubscribeMessage("moderator.resolveBuzz")
  public handleResolveBuzz(
    @MessageBody() rawPayload: unknown,
    @ConnectedSocket() socket: AuthenticatedPlayerSocket,
  ): ActionResult {
    return this.runAction(() => {
      const payload: ResolveBuzzPayload = resolveBuzzPayloadSchema.parse(rawPayload);
      const session = this.requireSession(socket);
      this.requireModerator(session, this.requirePlayerId(socket));
      this.timeoutScheduler.cancel(session.sessionCode);

      const phase = session.currentQuestion.phase;

      if (phase !== "buzzInPhase" && phase !== "moderatorResolution") {
        throw new AbcdNotOpenError();
      }

      if (phase === "buzzInPhase") {
        session.currentQuestion.transitionTo("moderatorResolution");
      }

      if (payload.outcome === "correct") {
        const score = session.scoreBoard.addSystemPoints(
          payload.playerId,
          BASE_POINT + FIRST_BUZZ_BONUS,
        );
        this.broadcastPlayerAndTeamScore(session, payload.playerId, score);
        session.currentQuestion.transitionTo("closed");
        this.broadcastQuestionState(session);
        return {};
      }

      // A wrong spoken answer costs the player a point — and, since a
      // team's score is the sum of its members', their team too. Each
      // player gets one go per question (the buzzer queue sees to that),
      // so this can't be lost twice on the same question.
      const penalized = session.scoreBoard.addSystemPoints(
        payload.playerId,
        -WRONG_OPEN_ANSWER_PENALTY,
      );
      this.broadcastPlayerAndTeamScore(session, payload.playerId, penalized);
      this.rejectBuzz(session, payload.playerId);
      return {};
    });
  }

  @SubscribeMessage("moderator.advancePhase")
  public handleAdvancePhase(
    @MessageBody() rawPayload: unknown,
    @ConnectedSocket() socket: AuthenticatedPlayerSocket,
  ): ActionResult {
    return this.runAction(() => {
      const payload: AdvancePhasePayload = advancePhasePayloadSchema.parse(rawPayload);
      const session = this.requireSession(socket);
      this.requireModerator(session, this.requirePlayerId(socket));
      this.timeoutScheduler.cancel(session.sessionCode);

      if (payload.targetPhase === "abcdPhase") {
        this.enterAbcdPhase(session);
      } else {
        this.advanceQuestionPhase(session, payload.targetPhase);
        this.broadcastQuestionState(session);
      }

      return {};
    });
  }

  @SubscribeMessage("answerAbcd")
  public handleAnswerAbcd(
    @MessageBody() rawPayload: unknown,
    @ConnectedSocket() socket: AuthenticatedPlayerSocket,
  ): ActionResult<{ correct: boolean }> {
    return this.runAction(() => {
      const payload: AnswerAbcdPayload = answerAbcdPayloadSchema.parse(rawPayload);
      const session = this.requireSession(socket);
      const playerId = this.requirePlayerId(socket);

      if (session.currentQuestion.phase !== "abcdPhase") {
        throw new AbcdNotOpenError();
      }

      const question = session.activeQuestion;

      if (question === null) {
        throw new NoActiveQuestionError();
      }

      if (session.lobby.getPlayer(playerId)?.role !== "player") {
        throw Object.assign(new Error("Only players answer."), {
          code: ERROR_CODES.OBSERVER_CANNOT_PLAY,
        });
      }

      // The first pick is final: no changing an answer once the others
      // have seen it on the moderator's screen.
      if (session.abcdAnswers.has(playerId)) {
        throw Object.assign(new Error("You have already answered this question."), {
          code: ERROR_CODES.ALREADY_ANSWERED,
        });
      }

      const answerKey = question.answerKey as ClassicQuizAnswerKey;
      const isCorrect = payload.selectedOptionIndex === answerKey.correctOptionIndex;
      session.abcdAnswers.set(playerId, payload.selectedOptionIndex);

      if (isCorrect) {
        const score = session.scoreBoard.addSystemPoints(playerId, BASE_POINT);
        this.broadcastPlayerAndTeamScore(session, playerId, score);
      }

      this.sendAbcdAnswersToModerator(session);
      this.sessionRegistry.persist(session.sessionCode);
      return { correct: isCorrect };
    });
  }

  @SubscribeMessage("moderator.overrideScore")
  public handleOverrideScore(
    @MessageBody() rawPayload: unknown,
    @ConnectedSocket() socket: AuthenticatedPlayerSocket,
  ): ActionResult {
    return this.runAction(() => {
      const payload: OverrideScorePayload = overrideScorePayloadSchema.parse(rawPayload);
      const session = this.requireSession(socket);
      this.requireModerator(session, this.requirePlayerId(socket));

      const score = session.scoreBoard.addManualPoints(payload.playerId, payload.deltaPoints);
      this.broadcastPlayerAndTeamScore(session, payload.playerId, score);

      return {};
    });
  }

  @SubscribeMessage("moderator.nextQuestion")
  public handleNextQuestion(
    @ConnectedSocket() socket: AuthenticatedPlayerSocket,
  ): ActionResult<{ roundCompleted: boolean }> {
    return this.runAction(() => {
      const session = this.requireSession(socket);
      this.requireModerator(session, this.requirePlayerId(socket));
      this.timeoutScheduler.cancel(session.sessionCode);

      if (!this.roundHasNextQuestion(session)) {
        session.roundCompleted = true;
        this.broadcastGameEvent(session, {
          type: "roundCompleted",
          sessionCode: session.sessionCode,
        });
        return { roundCompleted: true };
      }

      this.presentNextQuestionOfRound(session);

      return { roundCompleted: false };
    });
  }

  @SubscribeMessage("moderator.musicPlayback")
  public handleMusicPlayback(
    @MessageBody() rawPayload: unknown,
    @ConnectedSocket() socket: AuthenticatedPlayerSocket,
  ): ActionResult {
    return this.runAction(() => {
      const payload = musicPlaybackActionSchema.parse(rawPayload);
      const session = this.requireSession(socket);
      this.requireModerator(session, this.requirePlayerId(socket));

      if (!this.isMusicRound(session)) {
        throw new NoActiveQuestionError();
      }

      if (this.musicOrchestrator.control(session, payload.action)) {
        this.broadcastMusicPlaybackChanged(session);
      }

      return {};
    });
  }

  @SubscribeMessage("moderator.revealMore")
  public handleRevealMore(
    @ConnectedSocket() socket: AuthenticatedPlayerSocket,
  ): ActionResult<{ revealPercent: number }> {
    return this.runAction(() => {
      const session = this.requireSession(socket);
      this.requireModerator(session, this.requirePlayerId(socket));

      if (!this.isPictureRound(session)) {
        throw new NoActiveQuestionError();
      }

      const revealPercent = this.pictureOrchestrator.revealMore(session);
      this.broadcastPictureRevealChanged(session, revealPercent);

      return { revealPercent };
    });
  }

  @SubscribeMessage("moderator.updateTimerSettings")
  public handleUpdateTimerSettings(
    @MessageBody() rawPayload: unknown,
    @ConnectedSocket() socket: AuthenticatedPlayerSocket,
  ): ActionResult {
    return this.runAction(() => {
      const payload: UpdateTimerSettingsPayload =
        updateTimerSettingsPayloadSchema.parse(rawPayload);
      const { scope, ...patch } = payload;
      const session = this.requireSession(socket);
      this.requireModerator(session, this.requirePlayerId(socket));

      if (session.activeRound === null) {
        // No question in progress yet (still in the lobby) — scope is
        // moot, just stage the change for when the round starts.
        const nextConfig = this.roundOrchestrator.updatePendingModeConfig(session, patch);
        this.broadcastTimerSettingsChanged(session, nextConfig);
        return {};
      }

      const nextConfig =
        scope === "currentQuestion"
          ? this.roundOrchestrator.updateCurrentQuestionModeConfig(session, patch)
          : this.roundOrchestrator.updateModeConfig(session, patch);

      this.rescheduleActiveTimer(session, nextConfig);
      this.broadcastTimerSettingsChanged(session, nextConfig);

      return {};
    });
  }

  @SubscribeMessage("moderator.switchRound")
  public handleSwitchRound(
    @MessageBody() rawPayload: unknown,
    @ConnectedSocket() socket: AuthenticatedPlayerSocket,
  ): ActionResult {
    return this.runAction(() => {
      const payload: SwitchRoundPayload = switchRoundPayloadSchema.parse(rawPayload);
      const session = this.requireSession(socket);
      this.requireModerator(session, this.requirePlayerId(socket));
      this.timeoutScheduler.cancel(session.sessionCode);

      const targetRound = session.customQuiz?.rounds[payload.roundIndex];

      if (session.customQuiz === null || targetRound === undefined) {
        throw new InvalidRoundIndexError(payload.roundIndex);
      }

      this.startRoundAtIndex(
        session,
        payload.roundIndex,
        session.customQuiz.rounds.length,
        targetRound.gameModeId,
      );

      return {};
    });
  }

  @SubscribeMessage("moderator.loadQuiz")
  public handleLoadQuiz(
    @MessageBody() rawPayload: unknown,
    @ConnectedSocket() socket: AuthenticatedPlayerSocket,
  ): ActionResult {
    return this.runAction(() => {
      const payload: LoadQuizPayload = loadQuizPayloadSchema.parse(rawPayload);
      const session = this.requireSession(socket);
      this.requireModerator(session, this.requirePlayerId(socket));
      this.timeoutScheduler.cancel(session.sessionCode);

      session.customQuiz = payload.quiz;

      if (payload.theme !== undefined) {
        session.theme = payload.theme;
        this.broadcastGameEvent(session, {
          type: "themeChanged",
          sessionCode: session.sessionCode,
          theme: payload.theme,
        });
      }

      const firstRound = payload.quiz.rounds[FIRST_ROUND_INDEX];

      if (firstRound === undefined) {
        throw new InvalidRoundIndexError(FIRST_ROUND_INDEX);
      }

      this.startRoundAtIndex(
        session,
        FIRST_ROUND_INDEX,
        payload.quiz.rounds.length,
        firstRound.gameModeId,
      );

      return {};
    });
  }

  @SubscribeMessage("moderator.setPictureFullscreen")
  public handleSetPictureFullscreen(
    @MessageBody() rawPayload: unknown,
    @ConnectedSocket() socket: AuthenticatedPlayerSocket,
  ): ActionResult {
    return this.runAction(() => {
      const payload: SetPictureFullscreenPayload =
        setPictureFullscreenPayloadSchema.parse(rawPayload);
      const session = this.requireSession(socket);
      this.requireModerator(session, this.requirePlayerId(socket));

      if (!this.isPictureRound(session)) {
        throw new NoActiveQuestionError();
      }

      this.setPictureFullscreen(session, payload.enabled);

      return {};
    });
  }

  @SubscribeMessage("moderator.setScoreboardVisible")
  public handleSetScoreboardVisible(
    @MessageBody() rawPayload: unknown,
    @ConnectedSocket() socket: AuthenticatedPlayerSocket,
  ): ActionResult {
    return this.runAction(() => {
      const payload: SetScoreboardVisiblePayload =
        setScoreboardVisiblePayloadSchema.parse(rawPayload);
      const session = this.requireSession(socket);
      this.requireModerator(session, this.requirePlayerId(socket));

      if (session.scoreboardBroadcastVisible === payload.visible) {
        return {};
      }

      session.scoreboardBroadcastVisible = payload.visible;
      this.broadcastGameEvent(session, {
        type: "scoreboardVisibilityChanged",
        sessionCode: session.sessionCode,
        visible: payload.visible,
      });

      return {};
    });
  }

  /**
   * Starts, restarts or takes down the moderator's hurry-up countdown.
   * The server only keeps the deadline so a late joiner sees the same
   * clock; nothing happens when it runs out.
   */
  @SubscribeMessage("moderator.setCountdown")
  public handleSetModeratorCountdown(
    @MessageBody() rawPayload: unknown,
    @ConnectedSocket() socket: AuthenticatedPlayerSocket,
  ): ActionResult {
    return this.runAction(() => {
      const payload: SetModeratorCountdownPayload =
        setModeratorCountdownPayloadSchema.parse(rawPayload);
      const session = this.requireSession(socket);
      this.requireModerator(session, this.requirePlayerId(socket));

      const now = Date.now();
      session.moderatorCountdown =
        payload.durationMs === null
          ? null
          : { endsAtEpochMs: now + payload.durationMs, durationMs: payload.durationMs };

      this.broadcastGameEvent(session, {
        type: "moderatorCountdownChanged",
        sessionCode: session.sessionCode,
        endsAtEpochMs: session.moderatorCountdown?.endsAtEpochMs ?? null,
        durationMs: session.moderatorCountdown?.durationMs ?? null,
        serverNowEpochMs: now,
      });

      return {};
    });
  }

  @SubscribeMessage("moderator.setTheme")
  public handleSetTheme(
    @MessageBody() rawPayload: unknown,
    @ConnectedSocket() socket: AuthenticatedPlayerSocket,
  ): ActionResult {
    return this.runAction(() => {
      const payload: SetThemePayload = setThemePayloadSchema.parse(rawPayload);
      const session = this.requireSession(socket);
      this.requireModerator(session, this.requirePlayerId(socket));

      const theme = findBuiltInTheme(payload.themeId);

      if (theme === undefined) {
        throw new UnknownThemeError(payload.themeId);
      }

      session.theme = theme;
      this.broadcastGameEvent(session, {
        type: "themeChanged",
        sessionCode: session.sessionCode,
        theme,
      });

      return {};
    });
  }

  @SubscribeMessage("moderator.updatePictureModeConfig")
  public handleUpdatePictureModeConfig(
    @MessageBody() rawPayload: unknown,
    @ConnectedSocket() socket: AuthenticatedPlayerSocket,
  ): ActionResult {
    return this.runAction(() => {
      const payload: UpdatePictureModeConfigPayload =
        updatePictureModeConfigPayloadSchema.parse(rawPayload);
      const session = this.requireSession(socket);
      this.requireModerator(session, this.requirePlayerId(socket));

      if (!this.isPictureRound(session)) {
        throw new NoActiveQuestionError();
      }

      const nextConfig = this.pictureOrchestrator.updateModeConfig(session, payload);

      this.broadcastGameEvent(session, {
        type: "pictureModeConfigChanged",
        sessionCode: session.sessionCode,
        revealMode: nextConfig.revealMode,
        revealStyle: nextConfig.revealStyle,
        revealDurationMs: nextConfig.revealDurationMs,
        revealStepPercent: nextConfig.revealStepPercent,
        revealPercent: session.pictureRevealPercent,
        ...(session.pictureRevealStartEpochMs !== null
          ? { revealStartEpochMs: session.pictureRevealStartEpochMs }
          : {}),
      });

      return {};
    });
  }

  // --- Familiada (docs/04-game-modes-catalog.md) -----------------------

  @SubscribeMessage("moderator.familiadaResolveBuzz")
  public handleFamiliadaResolveBuzz(
    @MessageBody() rawPayload: unknown,
    @ConnectedSocket() socket: AuthenticatedPlayerSocket,
  ): ActionResult<{ correct: boolean }> {
    return this.runAction(() => {
      const payload: FamiliadaResolveBuzzPayload =
        familiadaResolveBuzzPayloadSchema.parse(rawPayload);
      const session = this.requireSession(socket);
      this.requireModerator(session, this.requirePlayerId(socket));
      this.timeoutScheduler.cancel(session.sessionCode);

      if (!this.isFamiliadaRound(session)) {
        throw new NoActiveQuestionError();
      }

      const phase = session.currentQuestion.phase;

      if (phase !== "buzzInPhase" && phase !== "moderatorResolution") {
        throw new AbcdNotOpenError();
      }

      if (phase === "buzzInPhase") {
        session.currentQuestion.transitionTo("moderatorResolution");
      }

      const { correct } = this.familiadaOrchestrator.resolveFaceoffAttempt(
        session,
        payload.playerId,
        payload.answerIndex,
      );

      // A miss does not reopen the buzzer. The buzz only decided who spoke
      // first; the question is then passed from side to side, and the
      // orchestrator has already moved the turn to whoever it reached — so
      // the moderator judges the next attempt with this same action.
      this.broadcastQuestionState(session);
      this.broadcastFamiliadaBoardChanged(session);
      return { correct };
    });
  }

  @SubscribeMessage("moderator.familiadaReveal")
  public handleFamiliadaReveal(
    @MessageBody() rawPayload: unknown,
    @ConnectedSocket() socket: AuthenticatedPlayerSocket,
  ): ActionResult<{ allRevealed: boolean }> {
    return this.runAction(() => {
      const payload: FamiliadaRevealPayload = familiadaRevealPayloadSchema.parse(rawPayload);
      const session = this.requireSession(socket);
      this.requireModerator(session, this.requirePlayerId(socket));

      if (!this.isFamiliadaRound(session) || session.familiadaControllingPlayerId === null) {
        throw new NoActiveQuestionError();
      }

      const { allRevealed } = this.familiadaOrchestrator.revealAnswerAt(
        session,
        payload.answerIndex,
      );
      this.broadcastFamiliadaBoardChanged(session);

      if (allRevealed) {
        this.awardFamiliadaPot(session, session.familiadaControllingPlayerId);
      }

      return { allRevealed };
    });
  }

  @SubscribeMessage("moderator.familiadaStrike")
  public handleFamiliadaStrike(
    @ConnectedSocket() socket: AuthenticatedPlayerSocket,
  ): ActionResult<{ strikes: number; stealOpened: boolean }> {
    return this.runAction(() => {
      const session = this.requireSession(socket);
      this.requireModerator(session, this.requirePlayerId(socket));

      if (!this.isFamiliadaRound(session) || session.familiadaControllingPlayerId === null) {
        throw new NoActiveQuestionError();
      }

      const { strikes, stealOpened } = this.familiadaOrchestrator.strike(session);
      this.broadcastFamiliadaBoardChanged(session);

      return { strikes, stealOpened };
    });
  }

  @SubscribeMessage("moderator.familiadaSteal")
  public handleFamiliadaSteal(
    @MessageBody() rawPayload: unknown,
    @ConnectedSocket() socket: AuthenticatedPlayerSocket,
  ): ActionResult<{ correct: boolean }> {
    return this.runAction(() => {
      const payload: FamiliadaStealPayload = familiadaStealPayloadSchema.parse(rawPayload);
      const session = this.requireSession(socket);
      this.requireModerator(session, this.requirePlayerId(socket));

      if (!this.isFamiliadaRound(session) || !session.familiadaIsStealPhase) {
        throw new NoActiveQuestionError();
      }

      const { correct } = this.familiadaOrchestrator.resolveSteal(session, payload.answerIndex);
      session.familiadaIsStealPhase = false;

      // Either way the whole question's pot goes to one side: to the
      // stealers if they landed it — including everything the other team
      // had banked — and back to the team that built it if they did not.
      const awardedPlayerId = correct ? payload.playerId : session.familiadaControllingPlayerId;
      this.awardFamiliadaPot(session, awardedPlayerId);
      this.broadcastFamiliadaBoardChanged(session);

      return { correct };
    });
  }

  @SubscribeMessage("moderator.familiadaRevealRemaining")
  public handleFamiliadaRevealRemaining(
    @ConnectedSocket() socket: AuthenticatedPlayerSocket,
  ): ActionResult<{ revealedAll: boolean }> {
    return this.runAction(() => {
      const session = this.requireSession(socket);
      this.requireModerator(session, this.requirePlayerId(socket));

      if (!this.isFamiliadaRound(session)) {
        throw new NoActiveQuestionError();
      }

      this.familiadaOrchestrator.revealRemaining(session);
      this.broadcastFamiliadaBoardChanged(session);

      return { revealedAll: true };
    });
  }

  /** Awards the question's current running pot (the sum of every revealed slot's points) to whoever won it — the controlling team when the board fills up, or whichever side the steal favored. A no-op if there's nothing to award. */
  private awardFamiliadaPot(session: GameSession, playerId: string | null): void {
    if (session.familiadaPotAwarded) {
      return;
    }

    session.familiadaPotAwarded = true;

    if (playerId === null) {
      return;
    }

    const potPoints = this.familiadaOrchestrator.potPoints(session);

    if (potPoints <= 0) {
      return;
    }

    const score = session.scoreBoard.addSystemPoints(playerId, potPoints);
    this.broadcastPlayerAndTeamScore(session, playerId, score);
  }

  // --- Phase transitions + auto-timeouts --------------------------------

  /**
   * Broadcasts the freshly-presented question's buzzInPhase state and, if
   * the round's mode config asks for it (docs/00-assumptions.md §3.5),
   * schedules the auto-open-ABCD timer with a deadline clients can render
   * as a countdown.
   */
  /**
   * A rejected answer takes that player out of the queue and out of the
   * question. If others are still waiting, the next one is up and the
   * moderator stays in resolution; if not, the buzzer opens again for
   * everyone else, with the countdown and the picture reveal picking up
   * exactly where they stopped when the rejected player buzzed.
   *
   * Previously a rejection only moved the phase on: the player stayed
   * first in the queue, could not buzz again, and the question was stuck
   * in resolution with nothing left to resolve.
   */
  private rejectBuzz(session: GameSession, playerId: string): void {
    session.buzzerQueue.reject(playerId);
    this.broadcastBuzzerQueue(session);

    if (!session.buzzerQueue.isEmpty) {
      this.broadcastQuestionState(session);
      return;
    }

    // The state machine has no step back to buzzInPhase, so the question
    // gets a fresh one, the same reset beginActiveQuestion performs. The
    // buzzer queue is kept, which is what keeps rejected players out.
    session.currentQuestion = new QuestionStateMachine();
    session.currentQuestion.transitionTo("buzzInPhase");
    this.resumeQuestionClocks(session);
  }

  /** Stops the buzz-in countdown and a running picture reveal while someone answers. */
  private pauseQuestionClocks(session: GameSession): void {
    this.timeoutScheduler.cancel(session.sessionCode);

    if (session.currentQuestion.phase === "buzzInPhase" && session.phaseDeadlineEpochMs !== null) {
      session.pausedBuzzInRemainingMs = Math.max(0, session.phaseDeadlineEpochMs - Date.now());
      this.broadcastQuestionState(session);
    }

    if (this.isPictureRound(session) && this.pictureOrchestrator.pauseTimerReveal(session)) {
      this.broadcastPictureRevealChanged(session, session.pictureRevealPercent);
    }

    if (this.isMusicRound(session) && this.musicOrchestrator.pauseForAnswer(session)) {
      this.broadcastMusicPlaybackChanged(session);
    }
  }

  /** Restarts whatever pauseQuestionClocks stopped, from where it stopped. */
  private resumeQuestionClocks(session: GameSession): void {
    const remainingMs = session.pausedBuzzInRemainingMs;
    session.pausedBuzzInRemainingMs = null;
    const modeConfig = this.classicQuizModeConfigFor(session);

    if (remainingMs !== null && modeConfig?.abcdOpensAutomatically === true) {
      this.broadcastQuestionState(session, Date.now() + remainingMs);
      this.scheduleAutoOpenAbcd(session, remainingMs);
    } else {
      this.broadcastQuestionState(session);
    }

    if (this.isPictureRound(session) && this.pictureOrchestrator.resumeTimerReveal(session)) {
      this.broadcastPictureRevealChanged(session, session.pictureRevealPercent);
    }

    if (this.isMusicRound(session) && this.musicOrchestrator.resumeAfterAnswer(session)) {
      this.broadcastMusicPlaybackChanged(session);
    }
  }

  private presentBuzzInPhase(session: GameSession): void {
    const modeConfig = this.classicQuizModeConfigFor(session);
    const deadline =
      modeConfig?.abcdOpensAutomatically === true
        ? Date.now() + modeConfig.buzzInTimeoutMs
        : undefined;

    this.broadcastQuestionState(session, deadline);

    if (modeConfig?.abcdOpensAutomatically === true) {
      this.scheduleAutoOpenAbcd(session, modeConfig.buzzInTimeoutMs);
    }
  }

  private scheduleAutoOpenAbcd(session: GameSession, delayMs: number): void {
    const sessionCode = session.sessionCode;

    this.timeoutScheduler.schedule(sessionCode, delayMs, () => {
      if (!this.sessionRegistry.hasSession(sessionCode)) {
        return;
      }

      const currentSession = this.sessionRegistry.getByCode(sessionCode);

      // Someone may have buzzed in (cancels this timer) or the moderator may
      // have already acted manually right as this fired — re-check rather
      // than trust the closure's stale reference to the phase.
      if (currentSession.currentQuestion.phase !== "buzzInPhase") {
        return;
      }

      this.enterAbcdPhase(currentSession);
    });
  }

  /** Moves the current question into the ABCD phase and, unless the moderator disabled it, arms its own auto-close timer. */
  private enterAbcdPhase(session: GameSession): void {
    this.advanceQuestionPhase(session, "abcdPhase");

    const modeConfig = this.classicQuizModeConfigFor(session);

    if (modeConfig === undefined || !modeConfig.abcdClosesAutomatically) {
      this.broadcastQuestionState(session);
      return;
    }

    this.broadcastQuestionState(session, Date.now() + modeConfig.abcdTimeoutMs);
    this.scheduleAutoCloseAbcd(session, modeConfig);
  }

  private scheduleAutoCloseAbcd(session: GameSession, modeConfig: ClassicQuizModeConfig): void {
    const sessionCode = session.sessionCode;

    this.timeoutScheduler.schedule(sessionCode, modeConfig.abcdTimeoutMs, () => {
      if (!this.sessionRegistry.hasSession(sessionCode)) {
        return;
      }

      const currentSession = this.sessionRegistry.getByCode(sessionCode);

      if (currentSession.currentQuestion.phase !== "abcdPhase") {
        return;
      }

      currentSession.currentQuestion.transitionTo("closed");
      this.broadcastQuestionState(currentSession);
    });
  }

  /**
   * The question state machine only allows one step at a time
   * (buzzInPhase -> moderatorResolution -> abcdPhase|closed) — this lets a
   * single moderator action (or auto-timeout) skip straight from buzzInPhase
   * to abcdPhase/closed, e.g. when nobody buzzed in at all, without the
   * caller needing to know about the intermediate step.
   */
  private advanceQuestionPhase(session: GameSession, targetPhase: QuestionPhase): void {
    if (session.currentQuestion.phase === "buzzInPhase" && targetPhase !== "moderatorResolution") {
      session.currentQuestion.transitionTo("moderatorResolution");
    }

    session.currentQuestion.transitionTo(targetPhase);
  }

  private buzzerQueueSnapshot(session: GameSession): ReadonlyArray<{
    playerId: string;
    playerDisplayName: string;
    arrivalRank: number;
    receivedAtEpochMs: number;
  }> {
    return session.buzzerQueue.toSnapshot().map((entry) => ({
      playerId: entry.playerId,
      playerDisplayName: entry.playerDisplayName,
      arrivalRank: entry.arrivalRank,
      receivedAtEpochMs: entry.receivedAt,
    }));
  }

  private buildRejoinedQuestion(
    session: GameSession,
    buzzerQueueSnapshot: ReturnType<SessionGateway["buzzerQueueSnapshot"]>,
  ): RejoinedQuestion | null {
    const view = this.roundOrchestrator.currentQuestionView(session);

    if (view === null) {
      return null;
    }

    return {
      roundId: view.roundId,
      questionId: view.questionId,
      prompt: view.prompt,
      ...(view.mediaUrl !== undefined ? { mediaUrl: view.mediaUrl } : {}),
      options: view.options,
      questionNumber: view.questionNumber,
      totalQuestions: view.totalQuestions,
      phase: session.currentQuestion.phase,
      ...(session.phaseDeadlineEpochMs !== null
        ? { phaseDeadlineEpochMs: session.phaseDeadlineEpochMs }
        : {}),
      buzzerQueue: buzzerQueueSnapshot,
    };
  }

  private buildRejoinedPictureQuestion(
    session: GameSession,
    buzzerQueueSnapshot: ReturnType<SessionGateway["buzzerQueueSnapshot"]>,
  ): RejoinedPictureQuestion | null {
    const view = this.pictureOrchestrator.currentQuestionView(session);

    if (view === null) {
      return null;
    }

    return {
      roundId: view.roundId,
      questionId: view.questionId,
      imageUrl: view.imageUrl,
      questionNumber: view.questionNumber,
      totalQuestions: view.totalQuestions,
      phase: session.currentQuestion.phase,
      ...(session.phaseDeadlineEpochMs !== null
        ? { phaseDeadlineEpochMs: session.phaseDeadlineEpochMs }
        : {}),
      buzzerQueue: buzzerQueueSnapshot,
      revealMode: view.modeConfig.revealMode,
      revealStyle: view.modeConfig.revealStyle,
      revealDurationMs: view.modeConfig.revealDurationMs,
      revealStepPercent: view.modeConfig.revealStepPercent,
      revealPercent: session.pictureRevealPercent,
      ...(session.pictureRevealStartEpochMs !== null
        ? { revealStartEpochMs: session.pictureRevealStartEpochMs }
        : {}),
      fullscreen: session.pictureFullscreenEnabled,
    };
  }

  /**
   * Whether the session's active (or about-to-start) round is
   * "guess-the-picture" rather than classic-quiz. Reads customQuiz by
   * currentRoundIndex first, not activeRound, because moderator.switchRound
   * updates currentRoundIndex before it calls startRound() — activeRound
   * still holds the *previous* round for that brief window, which would
   * make this return the wrong mode right when it matters most. The two
   * agree everywhere else (activeRound is always customQuiz.rounds[currentRoundIndex]
   * once a round has actually started), so this is a safe reordering, not
   * a behavior change outside that window. Demo-round sessions have no
   * customQuiz at all, hence the activeRound fallback.
   */
  private isPictureRound(session: GameSession): boolean {
    const gameModeId =
      session.customQuiz?.rounds[session.currentRoundIndex]?.gameModeId ??
      session.activeRound?.gameModeId;

    return gameModeId === GUESS_THE_PICTURE_GAME_MODE_ID;
  }

  /** Same currentRoundIndex-first reasoning as isPictureRound above — see its doc comment. */
  private isFamiliadaRound(session: GameSession): boolean {
    const gameModeId =
      session.customQuiz?.rounds[session.currentRoundIndex]?.gameModeId ??
      session.activeRound?.gameModeId;

    return gameModeId === FAMILIADA_GAME_MODE_ID;
  }

  /**
   * Broadcasts a freshly-presented familiada question (the empty board)
   * and opens the buzzer for the face-off — unlike classic-quiz/picture,
   * there's no auto-open/auto-close timeout to schedule here: the deadline
   * is shown for reference only, and the moderator drives every transition
   * by hand (docs/04-game-modes-catalog.md's familiada entry).
   */
  private presentFamiliadaQuestion(
    session: GameSession,
    view: PresentedFamiliadaQuestionView,
  ): void {
    this.broadcastGameEvent(session, {
      type: "familiadaQuestionPresented",
      sessionCode: session.sessionCode,
      roundId: view.roundId,
      questionId: view.questionId,
      prompt: view.prompt,
      answerCount: view.answerCount,
      questionNumber: view.questionNumber,
      totalQuestions: view.totalQuestions,
      buzzInTimeoutMs: view.modeConfig.buzzInTimeoutMs,
    });

    this.presentFamiliadaBuzzInPhase(session);
    this.broadcastFamiliadaBoardChanged(session);
    this.sendFamiliadaAnswerKeyToModerator(session, view.questionId);
  }

  /** See familiadaAnswerKeyRevealedEventSchema's doc comment — emitted only to the moderator room, never broadcastGameEvent's whole-room room. */
  private sendFamiliadaAnswerKeyToModerator(session: GameSession, questionId: string): void {
    const answers = this.familiadaOrchestrator.fullAnswerKey(session);

    this.server.to(session.moderatorRoomName).emit("familiadaAnswerKeyRevealed", {
      type: "familiadaAnswerKeyRevealed",
      sessionCode: session.sessionCode,
      questionId,
      answers: [...answers],
    });
  }

  private presentFamiliadaBuzzInPhase(session: GameSession): void {
    const view = this.familiadaOrchestrator.currentQuestionView(session);
    const deadline = view !== null ? Date.now() + view.modeConfig.buzzInTimeoutMs : undefined;
    this.broadcastQuestionState(session, deadline);
  }

  private broadcastFamiliadaBoardChanged(session: GameSession): void {
    const board = this.familiadaOrchestrator.boardState(session);

    this.broadcastGameEvent(session, {
      type: "familiadaBoardChanged",
      sessionCode: session.sessionCode,
      revealedAnswers: [...board.revealedAnswers],
      strikes: board.strikes,
      controllingPlayerId: board.controllingPlayerId,
      isStealPhase: board.isStealPhase,
      controllingTeamId: board.controllingTeamId,
      currentAnswererPlayerId: board.currentAnswererPlayerId,
      faceoffTeamId: board.faceoffTeamId,
      faceoffLeadingAnswerIndex: board.faceoffLeadingAnswerIndex,
      faceoffAttemptedPlayerIds: [...board.faceoffAttemptedPlayerIds],
      stealTeamId: board.stealTeamId,
      isOpponentConferring: board.isOpponentConferring,
      isResolved: board.isResolved,
      stealOutcome: board.stealOutcome,
      wrongAnswerCount: board.wrongAnswerCount,
    });
  }

  private buildRejoinedFamiliadaQuestion(
    session: GameSession,
    buzzerQueueSnapshot: ReturnType<SessionGateway["buzzerQueueSnapshot"]>,
    isModerator: boolean,
  ): RejoinedFamiliadaQuestion | null {
    const view = this.familiadaOrchestrator.currentQuestionView(session);

    if (view === null) {
      return null;
    }

    const board = this.familiadaOrchestrator.boardState(session);

    return {
      roundId: view.roundId,
      questionId: view.questionId,
      prompt: view.prompt,
      answerCount: view.answerCount,
      questionNumber: view.questionNumber,
      totalQuestions: view.totalQuestions,
      phase: session.currentQuestion.phase,
      ...(session.phaseDeadlineEpochMs !== null
        ? { phaseDeadlineEpochMs: session.phaseDeadlineEpochMs }
        : {}),
      buzzerQueue: buzzerQueueSnapshot,
      revealedAnswers: board.revealedAnswers,
      strikes: board.strikes,
      controllingPlayerId: board.controllingPlayerId,
      isStealPhase: board.isStealPhase,
      controllingTeamId: board.controllingTeamId,
      currentAnswererPlayerId: board.currentAnswererPlayerId,
      faceoffTeamId: board.faceoffTeamId,
      faceoffLeadingAnswerIndex: board.faceoffLeadingAnswerIndex,
      faceoffAttemptedPlayerIds: board.faceoffAttemptedPlayerIds,
      stealTeamId: board.stealTeamId,
      isOpponentConferring: board.isOpponentConferring,
      isResolved: board.isResolved,
      stealOutcome: board.stealOutcome,
      wrongAnswerCount: board.wrongAnswerCount,
      moderatorAnswerKey: isModerator ? this.familiadaOrchestrator.fullAnswerKey(session) : null,
    };
  }

  /**
   * Broadcasts a freshly-presented picture question and, for "timer"
   * reveal mode, records the reveal's start time so clients (including
   * ones that rejoin mid-question) can compute how far it's progressed.
   * "moderator" mode needs no scheduling at all — revealMore() drives it.
   */
  private presentPictureQuestion(session: GameSession, view: PresentedPictureQuestionView): void {
    session.pictureRevealStartEpochMs = view.modeConfig.revealMode === "timer" ? Date.now() : null;
    session.pausedBuzzInRemainingMs = null;

    this.broadcastGameEvent(session, {
      type: "pictureQuestionPresented",
      sessionCode: session.sessionCode,
      roundId: view.roundId,
      questionId: view.questionId,
      imageUrl: view.imageUrl,
      questionNumber: view.questionNumber,
      totalQuestions: view.totalQuestions,
      revealMode: view.modeConfig.revealMode,
      revealStyle: view.modeConfig.revealStyle,
      revealDurationMs: view.modeConfig.revealDurationMs,
      revealStepPercent: view.modeConfig.revealStepPercent,
      ...(session.pictureRevealStartEpochMs !== null
        ? { revealStartEpochMs: session.pictureRevealStartEpochMs }
        : {}),
      serverNowEpochMs: Date.now(),
    });

    this.broadcastQuestionState(session);
    this.revealAnswerToModerator(session);
  }

  /**
   * Shared tail end of both moderator.switchRound and moderator.loadQuiz —
   * "jump to a round" is the same operation whether the round comes from
   * the quiz already on the session or one the moderator just swapped in:
   * point currentRoundIndex at it, reset the per-round flags, broadcast
   * roundChanged, then present its first question through whichever
   * orchestrator the round's gameModeId calls for.
   */
  private startRoundAtIndex(
    session: GameSession,
    roundIndex: number,
    totalRounds: number,
    gameModeId: string,
  ): void {
    session.currentRoundIndex = roundIndex;
    session.roundCompleted = false;
    this.setPictureFullscreen(session, false);

    this.broadcastGameEvent(session, {
      type: "roundChanged",
      sessionCode: session.sessionCode,
      roundIndex,
      totalRounds,
      gameModeId,
    });

    this.presentFirstQuestionOfRound(session);
  }

  /** Presents the active round's first question through whichever orchestrator its game mode calls for. */
  private presentFirstQuestionOfRound(session: GameSession): void {
    this.resetQuestionAnswers(session);
    if (this.isPictureRound(session)) {
      this.presentPictureQuestion(session, this.pictureOrchestrator.startRound(session));
    } else if (this.isFamiliadaRound(session)) {
      this.presentFamiliadaQuestion(session, this.familiadaOrchestrator.startRound(session));
    } else if (this.isMusicRound(session)) {
      this.presentMusicQuestion(session, this.musicOrchestrator.startRound(session));
    } else {
      const view = this.roundOrchestrator.startRound(session);
      this.broadcastQuestionPresented(session, view);
      this.presentBuzzInPhase(session);
    }
  }

  private roundHasNextQuestion(session: GameSession): boolean {
    if (this.isPictureRound(session)) {
      return this.pictureOrchestrator.hasNextQuestion(session);
    }
    if (this.isFamiliadaRound(session)) {
      return this.familiadaOrchestrator.hasNextQuestion(session);
    }
    if (this.isMusicRound(session)) {
      return this.musicOrchestrator.hasNextQuestion(session);
    }
    return this.roundOrchestrator.hasNextQuestion(session);
  }

  private presentNextQuestionOfRound(session: GameSession): void {
    this.resetQuestionAnswers(session);
    if (this.isPictureRound(session)) {
      this.presentPictureQuestion(session, this.pictureOrchestrator.advanceToNextQuestion(session));
    } else if (this.isFamiliadaRound(session)) {
      this.presentFamiliadaQuestion(
        session,
        this.familiadaOrchestrator.advanceToNextQuestion(session),
      );
    } else if (this.isMusicRound(session)) {
      this.presentMusicQuestion(session, this.musicOrchestrator.advanceToNextQuestion(session));
    } else {
      const view = this.roundOrchestrator.advanceToNextQuestion(session);
      this.broadcastQuestionPresented(session, view);
      this.presentBuzzInPhase(session);
    }
  }

  // --- Answers: ABCD picks for the moderator, the right answer for all ---

  private resetQuestionAnswers(session: GameSession): void {
    session.abcdAnswers = new Map();
    session.answerRevealedQuestionId = null;
  }

  /** Everyone who is meant to answer: players only, not the moderator or observers (the viewer screen included). */
  private answeringPlayerIds(session: GameSession): ReadonlyArray<string> {
    return session.lobby
      .toLobbyState(session.sessionCode)
      .players.filter(
        (player) => player.role === "player" && player.connectionState === "connected",
      )
      .map((player) => player.playerId);
  }

  private abcdAnswersSummary(session: GameSession): {
    answers: Array<{
      playerId: string;
      playerDisplayName: string;
      teamId: string | null;
      selectedOptionIndex: number;
      correct: boolean;
    }>;
    playerCount: number;
    allAnswered: boolean;
  } {
    const answerKey = session.activeQuestion?.answerKey as ClassicQuizAnswerKey | undefined;
    const answers = [...session.abcdAnswers.entries()].map(([playerId, selectedOptionIndex]) => {
      const player = session.lobby.getPlayer(playerId);
      return {
        playerId,
        playerDisplayName: player?.displayName ?? playerId,
        teamId: player?.teamId ?? null,
        selectedOptionIndex,
        correct: selectedOptionIndex === answerKey?.correctOptionIndex,
      };
    });
    const expected = this.answeringPlayerIds(session);

    return {
      answers,
      playerCount: expected.length,
      allAnswered: expected.length > 0 && expected.every((id) => session.abcdAnswers.has(id)),
    };
  }

  /** The moderator's live view of who picked what — never sent to players, who would copy it. */
  private sendAbcdAnswersToModerator(session: GameSession): void {
    const questionId = session.activeQuestion?.id;

    if (questionId === undefined) {
      return;
    }

    this.server.to(session.moderatorRoomName).emit("abcdAnswersUpdated", {
      type: "abcdAnswersUpdated",
      sessionCode: session.sessionCode,
      questionId,
      ...this.abcdAnswersSummary(session),
    });
  }

  /** The right answer to the question on screen, for everyone — set once the question closes. */
  private revealedAnswer(session: GameSession): {
    questionId: string;
    answerText: string;
    correctOptionIndex: number | null;
  } | null {
    const question = session.activeQuestion;

    if (question === null || session.answerRevealedQuestionId !== question.id) {
      return null;
    }

    const answerText = this.moderatorAnswerText(session);

    if (answerText === null) {
      return null;
    }

    const isClassic =
      !this.isPictureRound(session) &&
      !this.isFamiliadaRound(session) &&
      !this.isMusicRound(session);
    const correctOptionIndex = isClassic
      ? (question.answerKey as ClassicQuizAnswerKey).correctOptionIndex
      : null;

    return { questionId: question.id, answerText, correctOptionIndex };
  }

  /**
   * Shows everyone the right answer the moment a question closes, however
   * it closed — accepted answer, moderator, or the timer. Familiada has
   * its own way of uncovering the board and is left to it.
   */
  private revealAnswerIfClosed(session: GameSession): void {
    const question = session.activeQuestion;

    if (
      question === null ||
      session.currentQuestion.phase !== "closed" ||
      session.answerRevealedQuestionId === question.id ||
      this.isFamiliadaRound(session)
    ) {
      return;
    }

    session.answerRevealedQuestionId = question.id;
    const revealed = this.revealedAnswer(session);

    if (revealed === null) {
      return;
    }

    this.broadcastGameEvent(session, {
      type: "answerRevealed",
      sessionCode: session.sessionCode,
      ...revealed,
    });
  }

  // --- Guess the music ---------------------------------------------------

  /**
   * Broadcasts a freshly-presented music question, already playing. When
   * the round plays on the moderator's device only, players get it
   * without the audio's address, which could give the answer away in its
   * file name; the moderator's room gets its own copy with it.
   */
  private presentMusicQuestion(session: GameSession, view: PresentedMusicQuestionView): void {
    session.pausedBuzzInRemainingMs = null;
    const event = {
      type: "musicQuestionPresented" as const,
      sessionCode: session.sessionCode,
      roundId: view.roundId,
      questionId: view.questionId,
      audioUrl: view.answerKey.audioUrl,
      startSeconds: view.answerKey.startSeconds,
      clipDurationMs: view.modeConfig.clipDurationMs,
      playOn: view.modeConfig.playOn,
      questionNumber: view.questionNumber,
      totalQuestions: view.totalQuestions,
      playbackOffsetMs: session.musicPlaybackOffsetMs,
      playbackStartEpochMs: session.musicPlaybackStartEpochMs,
      serverNowEpochMs: Date.now(),
    };

    if (view.modeConfig.playOn === "everyone") {
      this.broadcastGameEvent(session, event);
    } else {
      this.server
        .to(session.realtimeRoomName)
        .except(session.moderatorRoomName)
        .emit(event.type, { ...event, audioUrl: null });
      this.server.to(session.moderatorRoomName).emit(event.type, event);
    }

    this.broadcastQuestionState(session);
    this.revealAnswerToModerator(session);
  }

  private broadcastMusicPlaybackChanged(session: GameSession): void {
    this.broadcastGameEvent(session, {
      type: "musicPlaybackChanged",
      sessionCode: session.sessionCode,
      playbackOffsetMs: session.musicPlaybackOffsetMs,
      playbackStartEpochMs: session.musicPlaybackStartEpochMs,
      serverNowEpochMs: Date.now(),
    });
  }

  private buildRejoinedMusicQuestion(
    session: GameSession,
    buzzerQueueSnapshot: ReturnType<SessionGateway["buzzerQueueSnapshot"]>,
    isModerator: boolean,
  ): RejoinedMusicQuestion | null {
    const view = this.musicOrchestrator.currentQuestionView(session);

    if (view === null) {
      return null;
    }

    const canHearIt = isModerator || view.modeConfig.playOn === "everyone";

    return {
      roundId: view.roundId,
      questionId: view.questionId,
      audioUrl: canHearIt ? view.answerKey.audioUrl : null,
      startSeconds: view.answerKey.startSeconds,
      clipDurationMs: view.modeConfig.clipDurationMs,
      playOn: view.modeConfig.playOn,
      questionNumber: view.questionNumber,
      totalQuestions: view.totalQuestions,
      phase: session.currentQuestion.phase,
      buzzerQueue: buzzerQueueSnapshot,
      playbackOffsetMs: session.musicPlaybackOffsetMs,
      playbackStartEpochMs: session.musicPlaybackStartEpochMs,
    };
  }

  private isMusicRound(session: GameSession): boolean {
    const gameModeId =
      session.customQuiz?.rounds[session.currentRoundIndex]?.gameModeId ??
      session.activeRound?.gameModeId;

    return gameModeId === GUESS_THE_MUSIC_GAME_MODE_ID;
  }

  /** Single write path for pictureFullscreenEnabled so every caller (the moderator's toggle, and switchRound resetting it) broadcasts the same way. */
  private setPictureFullscreen(session: GameSession, enabled: boolean): void {
    if (session.pictureFullscreenEnabled === enabled) {
      return;
    }

    session.pictureFullscreenEnabled = enabled;
    this.broadcastGameEvent(session, {
      type: "pictureFullscreenChanged",
      sessionCode: session.sessionCode,
      enabled,
    });
  }

  private broadcastPictureRevealChanged(session: GameSession, revealPercent: number): void {
    this.broadcastGameEvent(session, {
      type: "pictureRevealChanged",
      sessionCode: session.sessionCode,
      revealPercent,
      ...(this.pictureOrchestrator.isTimerMode(session)
        ? { revealStartEpochMs: session.pictureRevealStartEpochMs }
        : {}),
      serverNowEpochMs: Date.now(),
    });
  }

  private classicQuizModeConfigFor(session: GameSession): ClassicQuizModeConfig | undefined {
    if (session.activeRound === null) {
      return undefined;
    }

    return this.roundOrchestrator.effectiveModeConfig(session);
  }

  /**
   * Re-arms whatever timer governs the phase in progress so a moderator's
   * live timer-settings edit takes effect immediately (docs/00-assumptions.md
   * §3.5) instead of waiting for the next question — cancels the
   * already-scheduled timer and, if the new settings still call for one,
   * schedules it fresh for the new duration from now.
   */
  private rescheduleActiveTimer(session: GameSession, modeConfig: ClassicQuizModeConfig): void {
    const phase = session.currentQuestion.phase;

    if (phase !== "buzzInPhase" && phase !== "abcdPhase") {
      return;
    }

    this.timeoutScheduler.cancel(session.sessionCode);

    if (phase === "buzzInPhase") {
      if (!modeConfig.abcdOpensAutomatically) {
        this.broadcastQuestionState(session);
        return;
      }

      this.broadcastQuestionState(session, Date.now() + modeConfig.buzzInTimeoutMs);
      this.scheduleAutoOpenAbcd(session, modeConfig.buzzInTimeoutMs);
      return;
    }

    if (!modeConfig.abcdClosesAutomatically) {
      this.broadcastQuestionState(session);
      return;
    }

    this.broadcastQuestionState(session, Date.now() + modeConfig.abcdTimeoutMs);
    this.scheduleAutoCloseAbcd(session, modeConfig);
  }

  private broadcastTimerSettingsChanged(
    session: GameSession,
    modeConfig: ClassicQuizModeConfig,
  ): void {
    this.broadcastGameEvent(session, {
      type: "timerSettingsChanged",
      sessionCode: session.sessionCode,
      abcdOpensAutomatically: modeConfig.abcdOpensAutomatically,
      abcdClosesAutomatically: modeConfig.abcdClosesAutomatically,
      buzzInTimeoutMs: modeConfig.buzzInTimeoutMs,
      abcdTimeoutMs: modeConfig.abcdTimeoutMs,
    });
  }

  // --- Helpers ---------------------------------------------------------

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
    void socket.join(this.playerRoomName(session, playerId));
    if (session.lobby.isModerator(playerId)) {
      void socket.join(session.moderatorRoomName);
    }
    session.connectedPlayerCount += 1;
    session.recordActivity(Date.now());
  }

  /** The moderator's countdown if it has not run out yet — a finished one is not worth showing someone who arrives later. */
  private runningModeratorCountdown(
    session: GameSession,
  ): { endsAtEpochMs: number; durationMs: number } | null {
    const countdown = session.moderatorCountdown;
    return countdown !== null && countdown.endsAtEpochMs > Date.now() ? countdown : null;
  }

  /** A room holding just one player's sockets — however many tabs they have open — so they can be told they were removed. */
  private playerRoomName(session: GameSession, playerId: string): string {
    return `${session.realtimeRoomName}:player:${playerId}`;
  }

  private requireSession(socket: AuthenticatedPlayerSocket): GameSession {
    if (socket.data.sessionCode === undefined) {
      throw Object.assign(new Error("Not connected to a session."), {
        code: ERROR_CODES.UNKNOWN_SESSION,
      });
    }

    return this.sessionRegistry.getByCode(socket.data.sessionCode);
  }

  private requirePlayerId(socket: AuthenticatedPlayerSocket): string {
    const { sessionCode, playerId } = socket.data;

    // A player the moderator removed keeps their socket for a moment —
    // until their screen hears about it and leaves — and must not be able
    // to buzz or answer in that time.
    const removedFromSession =
      sessionCode !== undefined &&
      playerId !== undefined &&
      this.sessionRegistry.hasSession(sessionCode) &&
      !this.sessionRegistry.getByCode(sessionCode).lobby.hasPlayer(playerId);

    if (playerId === undefined || removedFromSession) {
      throw Object.assign(new Error("Not identified in this session."), {
        code: ERROR_CODES.UNKNOWN_PLAYER,
      });
    }

    return playerId;
  }

  private requireModerator(session: GameSession, playerId: string): void {
    if (!session.lobby.isModerator(playerId)) {
      throw new NotModeratorError();
    }
  }

  private broadcastLobbyUpdated(session: GameSession): void {
    this.broadcastLobbyEvent(session, {
      type: "lobbyUpdated",
      lobby: session.lobby.toLobbyState(session.sessionCode),
    });
  }

  // Every change to a game is broadcast to its room, so this is where it
  // gets saved to the local database too: nothing changes that isn't
  // saved, and a restart picks up from exactly what the players last saw.
  private broadcastLobbyEvent(session: GameSession, event: LobbyEvent): void {
    this.server.to(session.realtimeRoomName).emit(event.type, event);
    this.sessionRegistry.persist(session.sessionCode);
  }

  private broadcastGameEvent(session: GameSession, event: GameEvent): void {
    this.server.to(session.realtimeRoomName).emit(event.type, event);
    this.sessionRegistry.persist(session.sessionCode);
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
      rejectedPlayerIds: [...session.buzzerQueue.rejectedPlayerIds],
    };

    this.broadcastGameEvent(session, event);
  }

  private broadcastQuestionState(session: GameSession, phaseDeadlineEpochMs?: number): void {
    const question = session.activeQuestion;

    if (question === null) {
      return;
    }

    // Mirrored onto the session so a rejoining client can be told the
    // countdown already in progress (docs/00-assumptions.md §3.2) instead
    // of the deadline only ever living in the events already broadcast.
    session.phaseDeadlineEpochMs = phaseDeadlineEpochMs ?? null;

    this.broadcastGameEvent(session, {
      type: "questionStateChanged",
      sessionCode: session.sessionCode,
      questionId: question.id,
      phase: session.currentQuestion.phase,
      ...(phaseDeadlineEpochMs !== undefined ? { phaseDeadlineEpochMs } : {}),
      serverNowEpochMs: Date.now(),
    });
    this.revealAnswerIfClosed(session);
  }

  private broadcastQuestionPresented(session: GameSession, view: PresentedQuestionView): void {
    this.broadcastGameEvent(session, {
      type: "questionPresented",
      sessionCode: session.sessionCode,
      roundId: view.roundId,
      questionId: view.questionId,
      prompt: view.prompt,
      ...(view.mediaUrl !== undefined ? { mediaUrl: view.mediaUrl } : {}),
      options: [...view.options],
      questionNumber: view.questionNumber,
      totalQuestions: view.totalQuestions,
      abcdOpensAutomatically: view.modeConfig.abcdOpensAutomatically,
      abcdClosesAutomatically: view.modeConfig.abcdClosesAutomatically,
      buzzInTimeoutMs: view.modeConfig.buzzInTimeoutMs,
      abcdTimeoutMs: view.modeConfig.abcdTimeoutMs,
    });
    session.pausedBuzzInRemainingMs = null;
    this.revealAnswerToModerator(session);
  }

  /**
   * The answer to the question just presented, to the moderator's own
   * socket only, through the same private channel the familiada answer
   * key uses.
   */
  private revealAnswerToModerator(session: GameSession): void {
    const answerText = this.moderatorAnswerText(session);
    const questionId = session.activeQuestion?.id;

    if (answerText === null || questionId === undefined) {
      return;
    }

    this.server.to(session.moderatorRoomName).emit("moderatorAnswerRevealed", {
      type: "moderatorAnswerRevealed",
      sessionCode: session.sessionCode,
      questionId,
      answerText,
    });
  }

  /** The right answer to the question on screen: a picture's expected answer, or a classic question's correct option. */
  private moderatorAnswerText(session: GameSession): string | null {
    if (this.isPictureRound(session)) {
      return this.pictureOrchestrator.currentAnswerText(session);
    }

    if (this.isFamiliadaRound(session)) {
      return null;
    }

    if (this.isMusicRound(session)) {
      return this.musicOrchestrator.currentAnswerText(session);
    }

    const answerKey = session.activeQuestion?.answerKey as ClassicQuizAnswerKey | undefined;
    return answerKey?.options[answerKey.correctOptionIndex] ?? null;
  }

  private broadcastPlayerAndTeamScore(
    session: GameSession,
    playerId: string,
    score: PlayerScore,
  ): void {
    this.emitPlayerScore(session, playerId, score);

    const teamId = session.lobby.teamIdForPlayer(playerId);

    if (teamId === null) {
      return;
    }

    const teamMemberIds = session.lobby.memberIdsOfTeam(teamId);
    const teamTotal = session.scoreBoard.teamTotal(teamMemberIds);

    this.broadcastGameEvent(session, {
      type: "teamScoreUpdated",
      sessionCode: session.sessionCode,
      teamId,
      systemPoints: teamTotal.systemPoints,
      manualPoints: teamTotal.manualPoints,
    });
  }

  private emitPlayerScore(session: GameSession, playerId: string, score: PlayerScore): void {
    this.broadcastGameEvent(session, {
      type: "playerScoreUpdated",
      sessionCode: session.sessionCode,
      playerId,
      systemPoints: score.systemPoints,
      manualPoints: score.manualPoints,
    });
  }

  /**
   * Wraps an action so every failure — a Zod validation error, a thrown
   * domain error with an ErrorCode, or anything unexpected — reaches the
   * caller as a typed ActionResult ack instead of an unhandled exception
   * (which would leave the client's ack callback hanging). See
   * packages/contracts/src/action-result.ts.
   */
  private runAction<TData extends object>(action: () => TData): ActionResult<TData> {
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
