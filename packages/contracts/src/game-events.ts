import { z } from "zod";
import { revealModeSchema, revealStyleSchema } from "./game-modes/guess-the-picture.js";
import {
  musicPlaybackChangedEventSchema,
  musicQuestionPresentedEventSchema,
} from "./game-modes/guess-the-music.js";
import { MAX_FAMILIADA_STRIKES } from "./game-modes/familiada.js";
import { themeSchema } from "./theme.js";

const MAX_REVEAL_PERCENT = 100;

/**
 * WebSocket event contracts shared between apps/backend and apps/frontend.
 * See docs/c4/03-components-game-engine.md for the domain components that
 * produce/consume these events.
 */

export const buzzerEntrySchema = z.object({
  playerId: z.string().min(1),
  playerDisplayName: z.string().min(1),
  arrivalRank: z.number().int().positive(),
  receivedAtEpochMs: z.number().int().nonnegative(),
});
export type BuzzerEntry = z.infer<typeof buzzerEntrySchema>;

export const buzzerQueueUpdatedEventSchema = z.object({
  type: z.literal("buzzerQueueUpdated"),
  sessionCode: z.string().min(1),
  entries: z.array(buzzerEntrySchema),
  /**
   * Players whose answer the moderator rejected on this question. They are
   * out of the queue and may not buzz again until the next question, and
   * their screen says so instead of offering a buzzer that would only be
   * refused.
   */
  rejectedPlayerIds: z.array(z.string().min(1)).default([]),
});
export type BuzzerQueueUpdatedEvent = z.infer<typeof buzzerQueueUpdatedEventSchema>;

export const questionPhaseSchema = z.enum([
  "presenting",
  "buzzInPhase",
  "moderatorResolution",
  "abcdPhase",
  "closed",
]);
export type QuestionPhase = z.infer<typeof questionPhaseSchema>;

export const questionStateChangedEventSchema = z.object({
  type: z.literal("questionStateChanged"),
  sessionCode: z.string().min(1),
  questionId: z.string().min(1),
  phase: questionPhaseSchema,
  /**
   * When this phase was entered via an automatic timeout (docs/00-assumptions.md
   * §3.5), the epoch-ms deadline the Timeout Scheduler will act on — lets
   * clients render a countdown. Absent for manually-triggered transitions,
   * since there is no deadline to show.
   */
  phaseDeadlineEpochMs: z.number().int().positive().optional(),
  /**
   * The server's clock at the moment this was sent. Deadlines are server
   * times, and a phone's clock can be seconds out from the computer
   * running the game; clients use this to correct for that instead of
   * counting down against their own clock.
   */
  serverNowEpochMs: z.number().int().positive().optional(),
});
export type QuestionStateChangedEvent = z.infer<typeof questionStateChangedEventSchema>;

export const teamScoreUpdatedEventSchema = z.object({
  type: z.literal("teamScoreUpdated"),
  sessionCode: z.string().min(1),
  teamId: z.string().min(1),
  systemPoints: z.number().int(),
  manualPoints: z.number().int(),
});
export type TeamScoreUpdatedEvent = z.infer<typeof teamScoreUpdatedEventSchema>;

export const playerScoreUpdatedEventSchema = z.object({
  type: z.literal("playerScoreUpdated"),
  sessionCode: z.string().min(1),
  playerId: z.string().min(1),
  systemPoints: z.number().int(),
  manualPoints: z.number().int(),
});
export type PlayerScoreUpdatedEvent = z.infer<typeof playerScoreUpdatedEventSchema>;

/**
 * Broadcast once per question, in addition to questionStateChanged — carries
 * the content a client needs to render the question (docs/07-realtime-flow-and-resilience.md).
 * `options` omits which one is correct; the server keeps that private until
 * the question resolves, matching how a real quiz host wouldn't read out
 * the answer key while asking the question.
 */
export const questionPresentedEventSchema = z.object({
  type: z.literal("questionPresented"),
  sessionCode: z.string().min(1),
  roundId: z.string().min(1),
  questionId: z.string().min(1),
  prompt: z.string().min(1),
  /** An optional image to show alongside the prompt (docs/06-data-model.md's Question.mediaUrl) — plain and always fully visible, unlike guess-the-picture's progressive reveal. */
  mediaUrl: z.string().url().optional(),
  options: z.array(z.string().min(1)),
  questionNumber: z.number().int().positive(),
  totalQuestions: z.number().int().positive(),
  /** The round's timer settings at the moment this question was presented — see timerSettingsChangedEvent for later live edits. */
  abcdOpensAutomatically: z.boolean(),
  abcdClosesAutomatically: z.boolean(),
  buzzInTimeoutMs: z.number().int().positive(),
  abcdTimeoutMs: z.number().int().positive(),
});
export type QuestionPresentedEvent = z.infer<typeof questionPresentedEventSchema>;

export const roundCompletedEventSchema = z.object({
  type: z.literal("roundCompleted"),
  sessionCode: z.string().min(1),
});
export type RoundCompletedEvent = z.infer<typeof roundCompletedEventSchema>;

/**
 * Broadcast when the moderator changes the round's timer settings mid-session
 * (docs/00-assumptions.md §3.5) via moderator.updateTimerSettings, so every
 * client's displayed settings stay in sync without needing to wait for the
 * next question.
 */
export const timerSettingsChangedEventSchema = z.object({
  type: z.literal("timerSettingsChanged"),
  sessionCode: z.string().min(1),
  abcdOpensAutomatically: z.boolean(),
  abcdClosesAutomatically: z.boolean(),
  buzzInTimeoutMs: z.number().int().positive(),
  abcdTimeoutMs: z.number().int().positive(),
});
export type TimerSettingsChangedEvent = z.infer<typeof timerSettingsChangedEventSchema>;

/**
 * Broadcast once per question for the "guess-the-picture" mode — the
 * sibling of questionPresentedEvent, kept as its own event rather than
 * widening questionPresentedEvent's fixed shape, since the two modes'
 * question content (options vs. an image) and reveal mechanics don't
 * overlap (docs/04-game-modes-catalog.md).
 */
export const pictureQuestionPresentedEventSchema = z.object({
  type: z.literal("pictureQuestionPresented"),
  sessionCode: z.string().min(1),
  roundId: z.string().min(1),
  questionId: z.string().min(1),
  imageUrl: z.string().url(),
  questionNumber: z.number().int().positive(),
  totalQuestions: z.number().int().positive(),
  revealMode: revealModeSchema,
  revealStyle: revealStyleSchema,
  revealDurationMs: z.number().int().positive(),
  revealStepPercent: z.number().int().positive(),
  /** Only meaningful in "timer" mode — the epoch ms clients compute elapsed-vs-revealDurationMs from. */
  revealStartEpochMs: z.number().int().positive().optional(),
  /** See questionStateChangedEventSchema.serverNowEpochMs. */
  serverNowEpochMs: z.number().int().positive().optional(),
});
export type PictureQuestionPresentedEvent = z.infer<typeof pictureQuestionPresentedEventSchema>;

/** Broadcast whenever the moderator manually reveals more of the image (docs/04-game-modes-catalog.md's "moderator" reveal mode). */
export const pictureRevealChangedEventSchema = z.object({
  type: z.literal("pictureRevealChanged"),
  sessionCode: z.string().min(1),
  revealPercent: z.number().int().min(0).max(MAX_REVEAL_PERCENT),
  /**
   * In "timer" mode the reveal is `revealPercent` plus however far the
   * clock has run since this moment; null means the timer is paused —
   * someone has buzzed in and is answering — and the picture holds at
   * `revealPercent`. Absent in "moderator" mode.
   */
  revealStartEpochMs: z.number().int().positive().nullable().optional(),
  /** See questionStateChangedEventSchema.serverNowEpochMs. */
  serverNowEpochMs: z.number().int().positive().optional(),
});
export type PictureRevealChangedEvent = z.infer<typeof pictureRevealChangedEventSchema>;

/**
 * Broadcast when the moderator switches the session to a different round
 * (moderator.switchRound) — arrives just before the round's own
 * questionPresented/pictureQuestionPresented event, which already carries
 * the question content; this one exists purely so every client can update
 * "round N of M" and which round is highlighted in a round switcher
 * without waiting on that follow-up event.
 */
export const roundChangedEventSchema = z.object({
  type: z.literal("roundChanged"),
  sessionCode: z.string().min(1),
  roundIndex: z.number().int().nonnegative(),
  totalRounds: z.number().int().positive(),
  gameModeId: z.string().min(1),
});
export type RoundChangedEvent = z.infer<typeof roundChangedEventSchema>;

/** Broadcast when the moderator toggles a fullscreen picture view for every player at once (guess-the-picture only). */
export const pictureFullscreenChangedEventSchema = z.object({
  type: z.literal("pictureFullscreenChanged"),
  sessionCode: z.string().min(1),
  enabled: z.boolean(),
});
export type PictureFullscreenChangedEvent = z.infer<typeof pictureFullscreenChangedEventSchema>;

/**
 * Broadcast when moderator.loadQuiz swaps in a quiz with its own theme, so
 * every client's colors/fonts/sounds stay in sync with the new quiz instead
 * of keeping whatever theme the previous quiz shipped. Not broadcast when
 * loadQuiz's theme is omitted, since nothing actually changed.
 */
export const themeChangedEventSchema = z.object({
  type: z.literal("themeChanged"),
  sessionCode: z.string().min(1),
  theme: themeSchema,
});
export type ThemeChangedEvent = z.infer<typeof themeChangedEventSchema>;

/**
 * Broadcast when the moderator changes the guess-the-picture round's reveal
 * settings live, via moderator.updatePictureModeConfig — the picture-round
 * sibling of timerSettingsChangedEvent. revealStartEpochMs is included (and
 * the reveal clock restarted server-side) whenever the new revealMode is
 * "timer", so every client's countdown resyncs to the change immediately
 * instead of drifting from whatever moment the old timer started at.
 */
export const pictureModeConfigChangedEventSchema = z.object({
  type: z.literal("pictureModeConfigChanged"),
  sessionCode: z.string().min(1),
  revealMode: revealModeSchema,
  revealStyle: revealStyleSchema,
  revealDurationMs: z.number().int().positive(),
  revealStepPercent: z.number().int().positive(),
  revealStartEpochMs: z.number().int().positive().optional(),
  /** Where the reveal actually stood at the moment of the change — lets a client switching away from "timer" mode show the frozen progress instead of resetting to whatever moderatorRevealPercent it last had. */
  revealPercent: z.number().int().min(0).max(MAX_REVEAL_PERCENT),
});
export type PictureModeConfigChangedEvent = z.infer<typeof pictureModeConfigChangedEventSchema>;

/** Broadcast when the moderator puts the current scores up on every player's screen at once, or takes them back down. */
export const scoreboardVisibilityChangedEventSchema = z.object({
  type: z.literal("scoreboardVisibilityChanged"),
  sessionCode: z.string().min(1),
  visible: z.boolean(),
});
export type ScoreboardVisibilityChangedEvent = z.infer<
  typeof scoreboardVisibilityChangedEventSchema
>;

/**
 * Broadcast once per question for "familiada" — the sibling of
 * questionPresentedEvent/pictureQuestionPresentedEvent, kept separate for
 * the same reason those two are: the question content (a ranked board of
 * hidden answers) doesn't overlap with either. `answerCount` alone (not the
 * answers themselves) is enough for a client to render the right number of
 * hidden slots before anything is revealed — familiadaBoardChangedEvent
 * below is what actually fills them in.
 */
export const familiadaQuestionPresentedEventSchema = z.object({
  type: z.literal("familiadaQuestionPresented"),
  sessionCode: z.string().min(1),
  roundId: z.string().min(1),
  questionId: z.string().min(1),
  prompt: z.string().min(1),
  answerCount: z.number().int().positive(),
  questionNumber: z.number().int().positive(),
  totalQuestions: z.number().int().positive(),
  buzzInTimeoutMs: z.number().int().positive(),
});
export type FamiliadaQuestionPresentedEvent = z.infer<typeof familiadaQuestionPresentedEventSchema>;

export const familiadaBoardSlotSchema = z.object({
  index: z.number().int().nonnegative(),
  text: z.string().min(1),
  points: z.number().int().positive(),
});
export type FamiliadaBoardSlot = z.infer<typeof familiadaBoardSlotSchema>;

/**
 * Broadcast whenever the board changes — a reveal, a strike, control
 * passing to whoever buzzed in first, or a steal attempt opening. One event
 * for all four instead of one each, since a client always needs to
 * re-render the whole board state together anyway (docs/04-game-modes-catalog.md).
 */
export const familiadaBoardChangedEventSchema = z.object({
  type: z.literal("familiadaBoardChanged"),
  sessionCode: z.string().min(1),
  revealedAnswers: z.array(familiadaBoardSlotSchema),
  strikes: z.number().int().min(0).max(MAX_FAMILIADA_STRIKES),
  controllingPlayerId: z.string().min(1).nullable(),
  isStealPhase: z.boolean(),
  /** The team that won the face-off and is working through the board. */
  controllingTeamId: z.string().min(1).nullable(),
  /**
   * Whose turn it is to speak. During the face-off that is the player the
   * pass has reached; during the control phase it is the next member of
   * the controlling team in rotation. Null once the question is resolved.
   */
  currentAnswererPlayerId: z.string().min(1).nullable(),
  /** The team the face-off pass currently sits with, while nobody has won the face-off yet. */
  faceoffTeamId: z.string().min(1).nullable(),
  /**
   * The answer the other side has to beat. Set when a face-off answer was
   * on the board but not the top one: the other team then gets one
   * attempt, and takes the question only with an answer worth more.
   */
  faceoffLeadingAnswerIndex: z.number().int().nonnegative().nullable(),
  /** Who has already had their face-off attempt, so nobody gets a second one. */
  faceoffAttemptedPlayerIds: z.array(z.string().min(1)),
  /** The team on its one steal attempt, once three strikes open it. */
  stealTeamId: z.string().min(1).nullable(),
  /** True while the opposing team has its moment to confer, at two strikes against the team in control. */
  isOpponentConferring: z.boolean(),
  /** Set once the question's pot has been awarded, so the moderator knows only the mop-up is left. */
  isResolved: z.boolean(),
  /** How the single steal attempt went, once it has been judged — a miss is shown as one big X across the stealing side's lamps. */
  stealOutcome: z.enum(["won", "missed"]).nullable(),
  /** Every wrong answer this question, of any kind — goes up by one each time the room should hear a miss. */
  wrongAnswerCount: z.number().int().nonnegative(),
});
export type FamiliadaBoardChangedEvent = z.infer<typeof familiadaBoardChangedEventSchema>;

/**
 * Sent only to the moderator's own socket (never broadcast to the room),
 * right after familiadaQuestionPresented — the moderator has to judge
 * spoken answers against the board, so unlike every other game-mode event
 * this one deliberately carries content the other clients must not see.
 */
export const familiadaAnswerKeyRevealedEventSchema = z.object({
  type: z.literal("familiadaAnswerKeyRevealed"),
  sessionCode: z.string().min(1),
  questionId: z.string().min(1),
  answers: z.array(familiadaBoardSlotSchema),
});
export type FamiliadaAnswerKeyRevealedEvent = z.infer<typeof familiadaAnswerKeyRevealedEventSchema>;

/**
 * The answer to the question on screen, sent only to the moderator's own
 * socket so they can judge a spoken answer without keeping the quiz file
 * open beside the game: the right option for a classic question, the
 * expected answer for a picture.
 */
export const moderatorAnswerRevealedEventSchema = z.object({
  type: z.literal("moderatorAnswerRevealed"),
  sessionCode: z.string().min(1),
  questionId: z.string().min(1),
  answerText: z.string().min(1),
});
export type ModeratorAnswerRevealedEvent = z.infer<typeof moderatorAnswerRevealedEventSchema>;

/** One player's ABCD pick, as the moderator sees it. */
export const abcdAnswerEntrySchema = z.object({
  playerId: z.string().min(1),
  playerDisplayName: z.string().min(1),
  teamId: z.string().min(1).nullable(),
  selectedOptionIndex: z.number().int().nonnegative(),
  correct: z.boolean(),
});
export type AbcdAnswerEntry = z.infer<typeof abcdAnswerEntrySchema>;

/**
 * Sent only to the moderator's own socket each time a player picks an
 * ABCD answer: everyone's pick so far, and whether every player has now
 * answered — so the moderator can close the question without waiting
 * for the timer.
 */
export const abcdAnswersUpdatedEventSchema = z.object({
  type: z.literal("abcdAnswersUpdated"),
  sessionCode: z.string().min(1),
  questionId: z.string().min(1),
  answers: z.array(abcdAnswerEntrySchema),
  /** Players expected to answer: everyone in the game but the moderator and observers. */
  playerCount: z.number().int().nonnegative(),
  allAnswered: z.boolean(),
});
export type AbcdAnswersUpdatedEvent = z.infer<typeof abcdAnswersUpdatedEventSchema>;

/**
 * Broadcast to the whole room once a question closes: the right answer,
 * for every screen to show — players, observers and the viewer screen
 * alike. For a classic question it also says which option was right.
 */
export const answerRevealedEventSchema = z.object({
  type: z.literal("answerRevealed"),
  sessionCode: z.string().min(1),
  questionId: z.string().min(1),
  answerText: z.string().min(1),
  correctOptionIndex: z.number().int().nonnegative().nullable(),
});
export type AnswerRevealedEvent = z.infer<typeof answerRevealedEventSchema>;

/** The moderator's optional hurry-up countdown, shown on every screen — see setModeratorCountdownPayloadSchema. */
export const moderatorCountdownChangedEventSchema = z.object({
  type: z.literal("moderatorCountdownChanged"),
  sessionCode: z.string().min(1),
  /** When it runs out, on the server's clock; null once the moderator takes it down. */
  endsAtEpochMs: z.number().int().nullable(),
  durationMs: z.number().int().positive().nullable(),
  serverNowEpochMs: z.number().int(),
});
export type ModeratorCountdownChangedEvent = z.infer<typeof moderatorCountdownChangedEventSchema>;

export const gameEventSchema = z.discriminatedUnion("type", [
  buzzerQueueUpdatedEventSchema,
  questionStateChangedEventSchema,
  teamScoreUpdatedEventSchema,
  playerScoreUpdatedEventSchema,
  questionPresentedEventSchema,
  roundCompletedEventSchema,
  timerSettingsChangedEventSchema,
  pictureQuestionPresentedEventSchema,
  pictureRevealChangedEventSchema,
  roundChangedEventSchema,
  pictureFullscreenChangedEventSchema,
  themeChangedEventSchema,
  pictureModeConfigChangedEventSchema,
  scoreboardVisibilityChangedEventSchema,
  familiadaQuestionPresentedEventSchema,
  familiadaBoardChangedEventSchema,
  familiadaAnswerKeyRevealedEventSchema,
  moderatorAnswerRevealedEventSchema,
  musicQuestionPresentedEventSchema,
  musicPlaybackChangedEventSchema,
  abcdAnswersUpdatedEventSchema,
  answerRevealedEventSchema,
  moderatorCountdownChangedEventSchema,
]);
export type GameEvent = z.infer<typeof gameEventSchema>;
