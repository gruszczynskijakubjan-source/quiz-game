import { z } from "zod";
import { questionPhaseSchema } from "./game-events.js";
import { classicQuizModeConfigSchema } from "./game-modes/classic-quiz.js";
import { guessThePictureModeConfigSchema } from "./game-modes/guess-the-picture.js";
import { quizSchema } from "./quiz.js";
import { themeSchema } from "./theme.js";

/**
 * Client -> server payloads for the moderator/player actions during an
 * active question, per docs/08-api-surface.md §2. Split from lobby.ts since
 * these only make sense once a session has left the lobby.
 */

export const resolveBuzzPayloadSchema = z.object({
  playerId: z.string().min(1),
  outcome: z.enum(["correct", "incorrect"]),
});
export type ResolveBuzzPayload = z.infer<typeof resolveBuzzPayloadSchema>;

export const overrideScorePayloadSchema = z.object({
  playerId: z.string().min(1),
  deltaPoints: z.number().int(),
});
export type OverrideScorePayload = z.infer<typeof overrideScorePayloadSchema>;

export const advancePhasePayloadSchema = z.object({
  targetPhase: questionPhaseSchema,
});
export type AdvancePhasePayload = z.infer<typeof advancePhasePayloadSchema>;

export const answerAbcdPayloadSchema = z.object({
  selectedOptionIndex: z.number().int().nonnegative(),
});
export type AnswerAbcdPayload = z.infer<typeof answerAbcdPayloadSchema>;

/**
 * Lets the moderator change the round's timer behavior — before the game
 * starts (docs/00-assumptions.md §3.5) or live, mid-question. `.partial()`
 * since a moderator adjusting one value (say, just disabling auto-advance)
 * shouldn't be forced to resend the others.
 */
const timerSettingsPatchSchema = classicQuizModeConfigSchema.partial();
export type TimerSettingsPatch = z.infer<typeof timerSettingsPatchSchema>;

/**
 * Whether a live, mid-question edit applies only to the question in
 * progress or persists for every question after it. Meaningless — and
 * ignored — before the game has started, since there's no "current
 * question" yet to scope to.
 */
export const updateTimerSettingsScopeSchema = z.enum(["currentQuestion", "allQuestions"]);
export type UpdateTimerSettingsScope = z.infer<typeof updateTimerSettingsScopeSchema>;

export const updateTimerSettingsPayloadSchema = timerSettingsPatchSchema.extend({
  scope: updateTimerSettingsScopeSchema.default("allQuestions"),
});
export type UpdateTimerSettingsPayload = z.infer<typeof updateTimerSettingsPayloadSchema>;

/**
 * Lets the moderator jump the whole session to a different round of the
 * uploaded quiz mid-game (docs/00-assumptions.md §3.7's rounds already
 * support a different gameModeId each) — the roster and ScoreBoard are
 * session-scoped, not round-scoped, so switching preserves both for free.
 */
export const switchRoundPayloadSchema = z.object({
  roundIndex: z.number().int().nonnegative(),
});
export type SwitchRoundPayload = z.infer<typeof switchRoundPayloadSchema>;

/** Broadcasts whether the moderator has enlarged the current picture question to fill every player's screen (guess-the-picture only). */
export const setPictureFullscreenPayloadSchema = z.object({
  enabled: z.boolean(),
});
export type SetPictureFullscreenPayload = z.infer<typeof setPictureFullscreenPayloadSchema>;

/**
 * Lets the moderator replace the session's quiz entirely, mid-game — not
 * just switch between rounds already baked into the quiz uploaded at
 * session creation (switchRoundPayloadSchema above), but load a different
 * quiz file (a different game entirely, potentially a different mode)
 * without losing the roster or scores, since neither is quiz-scoped either.
 * `theme` is optional the same way createSessionPayloadSchema's is —
 * omitting it keeps whatever theme the session already has.
 */
export const loadQuizPayloadSchema = z.object({
  quiz: quizSchema,
  theme: themeSchema.optional(),
});
export type LoadQuizPayload = z.infer<typeof loadQuizPayloadSchema>;

/**
 * Lets the moderator change how the current guess-the-picture round
 * reveals — switch between the automatic timer and moderator-stepped
 * modes, or retune the timer's duration/the step's percentage — live,
 * mid-round, the same way moderator.updateTimerSettings does for
 * classic-quiz's buzz-in/ABCD timers. `.partial()` for the same reason:
 * changing just revealMode shouldn't require resending every other field.
 */
export const updatePictureModeConfigPayloadSchema = guessThePictureModeConfigSchema.partial();
export type UpdatePictureModeConfigPayload = z.infer<typeof updatePictureModeConfigPayloadSchema>;

/** Lets the moderator put the current scores up on every player's screen at once (mirrors setPictureFullscreenPayloadSchema's broadcast-a-flag pattern) — works in any game mode, at any point in the game. */
export const setScoreboardVisiblePayloadSchema = z.object({
  visible: z.boolean(),
});
export type SetScoreboardVisiblePayload = z.infer<typeof setScoreboardVisiblePayloadSchema>;

/**
 * Lets the moderator switch the whole session to a different built-in theme
 * live, mid-game — a corner control rather than something scoped to
 * loadQuiz's quiz-swap flow, since a moderator may just want a different
 * look/soundtrack without touching the quiz itself. `themeId` (not a full
 * Theme) keeps this payload small even though built-in themes now embed
 * base64 audio — the server resolves it from the built-in registry
 * (packages/contracts/src/themes/index.ts) rather than trusting whatever
 * the client sends.
 */
export const setThemePayloadSchema = z.object({
  themeId: z.string().min(1),
});
export type SetThemePayload = z.infer<typeof setThemePayloadSchema>;

/** The longest countdown the moderator can start: ten minutes. */
export const MAX_MODERATOR_COUNTDOWN_MS = 600_000;

/**
 * A countdown the moderator puts on everyone's screen to hurry the room
 * along. It decides nothing: when it runs out nothing closes and nobody
 * loses points, it only shows that time is up. `durationMs: null` takes
 * it down.
 */
export const setModeratorCountdownPayloadSchema = z.object({
  durationMs: z.number().int().positive().max(MAX_MODERATOR_COUNTDOWN_MS).nullable(),
});
export type SetModeratorCountdownPayload = z.infer<typeof setModeratorCountdownPayloadSchema>;

// --- Familiada (docs/04-game-modes-catalog.md) --------------------------

/**
 * Judges one face-off attempt. `answerIndex` set means that player named
 * the slot, which reveals it and hands their team control of the board;
 * `null` means they missed, and the attempt passes to a player on the
 * other team who has not had one yet.
 *
 * The buzz-in only decides who speaks first. After that the question is
 * passed from side to side rather than re-opened for buzzing, which is why
 * this same action judges every attempt in the chain and not just the
 * first.
 */
export const familiadaResolveBuzzPayloadSchema = z.object({
  playerId: z.string().min(1),
  answerIndex: z.number().int().nonnegative().nullable(),
});
export type FamiliadaResolveBuzzPayload = z.infer<typeof familiadaResolveBuzzPayloadSchema>;

/** Reveals another slot for the team already in control, without requiring a fresh buzz-in. */
export const familiadaRevealPayloadSchema = z.object({
  answerIndex: z.number().int().nonnegative(),
});
export type FamiliadaRevealPayload = z.infer<typeof familiadaRevealPayloadSchema>;

/** Records a wrong guess from the controlling team — the third one opens the steal phase for everyone else. */
export const familiadaStrikePayloadSchema = z.object({});
export type FamiliadaStrikePayload = z.infer<typeof familiadaStrikePayloadSchema>;

/** Judges the other team's single steal attempt: `answerIndex` set (and correct) wins them the whole pot; `null`/wrong leaves it with the team that already controlled the board. */
export const familiadaStealPayloadSchema = z.object({
  playerId: z.string().min(1),
  answerIndex: z.number().int().nonnegative().nullable(),
});
export type FamiliadaStealPayload = z.infer<typeof familiadaStealPayloadSchema>;

/**
 * Turns over every slot still hidden once the question has been decided,
 * so the room sees the answers it missed before the moderator moves on.
 * Awards nothing: the pot was settled when the question resolved, and
 * these slots were never named by anyone.
 */
export const familiadaRevealRemainingPayloadSchema = z.object({});
export type FamiliadaRevealRemainingPayload = z.infer<typeof familiadaRevealRemainingPayloadSchema>;
