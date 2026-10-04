import { z } from "zod";

/**
 * The mode-specific `modeConfig`/`answerKey` shapes for "guess-the-music":
 * a fragment of a song or melody plays until a player buzzes in with the
 * right title, judged by the moderator the same way guess-the-picture's
 * buzz-in flow is. The clip stops while someone answers and plays on from
 * the same point after a rejection, just as a timed picture reveal does.
 */
export const GUESS_THE_MUSIC_GAME_MODE_ID = "guess-the-music" as const;

const DEFAULT_CLIP_DURATION_MS = 30_000;

/**
 * Where the clip is heard: only on the moderator's device ("moderator"),
 * typically the one hooked up to the room's speakers, or on every
 * player's device too ("everyone"), for games played apart. In
 * "moderator" mode players never receive the audio's address, which could
 * give the answer away in its file name.
 */
export const musicPlayOnSchema = z.enum(["moderator", "everyone"]);
export type MusicPlayOn = z.infer<typeof musicPlayOnSchema>;

export const guessTheMusicModeConfigSchema = z.object({
  /** How long each fragment plays before it stops on its own, in ms. */
  clipDurationMs: z.number().int().positive().default(DEFAULT_CLIP_DURATION_MS),
  playOn: musicPlayOnSchema.default("moderator"),
});
export type GuessTheMusicModeConfig = z.infer<typeof guessTheMusicModeConfigSchema>;

export const guessTheMusicAnswerKeySchema = z.object({
  audioUrl: z.string().url(),
  /** Where in the recording the fragment starts, in seconds. */
  startSeconds: z.number().nonnegative().default(0),
  /** Judged by the moderator; never sent to players. */
  answer: z.string().min(1),
});
export type GuessTheMusicAnswerKey = z.infer<typeof guessTheMusicAnswerKeySchema>;

/** Moderator's transport controls for the fragment on screen. */
export const musicPlaybackActionSchema = z.object({
  action: z.enum(["play", "pause", "restart"]),
});
export type MusicPlaybackActionPayload = z.infer<typeof musicPlaybackActionSchema>;

/**
 * Broadcast once per music question. `audioUrl` is null for players when
 * the round plays on the moderator's device only; the moderator's own
 * copy always carries it.
 */
export const musicQuestionPresentedEventSchema = z.object({
  type: z.literal("musicQuestionPresented"),
  sessionCode: z.string().min(1),
  roundId: z.string().min(1),
  questionId: z.string().min(1),
  audioUrl: z.string().url().nullable(),
  startSeconds: z.number().nonnegative(),
  clipDurationMs: z.number().int().positive(),
  playOn: musicPlayOnSchema,
  questionNumber: z.number().int().positive(),
  totalQuestions: z.number().int().positive(),
  playbackOffsetMs: z.number().int().nonnegative(),
  /** The fragment's position is playbackOffsetMs plus time since this moment; null means paused. */
  playbackStartEpochMs: z.number().int().positive().nullable(),
  serverNowEpochMs: z.number().int().positive().optional(),
});
export type MusicQuestionPresentedEvent = z.infer<typeof musicQuestionPresentedEventSchema>;

/** Broadcast whenever the fragment starts, stops or starts over — see musicQuestionPresentedEvent's playback fields. */
export const musicPlaybackChangedEventSchema = z.object({
  type: z.literal("musicPlaybackChanged"),
  sessionCode: z.string().min(1),
  playbackOffsetMs: z.number().int().nonnegative(),
  playbackStartEpochMs: z.number().int().positive().nullable(),
  serverNowEpochMs: z.number().int().positive().optional(),
});
export type MusicPlaybackChangedEvent = z.infer<typeof musicPlaybackChangedEventSchema>;
