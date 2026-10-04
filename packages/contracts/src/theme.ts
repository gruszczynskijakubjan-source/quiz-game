import { z } from "zod";

/**
 * The "theme contract" from docs/00-assumptions.md §3.6.
 *
 * Deliberately small and flat: every field here must be fillable through a
 * plain form in the quiz creator (a color picker, a font dropdown, an asset
 * upload) — this schema is the boundary that keeps theme authoring simple.
 * The Theme Rendering Engine (frontend) never reads anything beyond it, so a
 * new theme can never require an application code change.
 */

export const themeFontRoleSchema = z.enum(["display", "body", "mono"]);
export type ThemeFontRole = z.infer<typeof themeFontRoleSchema>;

export const themeColorTokensSchema = z.object({
  background: z.string(),
  surface: z.string(),
  ink: z.string(),
  inkMuted: z.string(),
  accent: z.string(),
  accentInk: z.string(),
});
export type ThemeColorTokens = z.infer<typeof themeColorTokensSchema>;

export const themeFontTokensSchema = z.object({
  display: z.string(),
  body: z.string(),
  mono: z.string(),
});
export type ThemeFontTokens = z.infer<typeof themeFontTokensSchema>;

export const themeSoundTokensSchema = z.object({
  buzzIn: z.string().url().optional(),
  correctAnswer: z.string().url().optional(),
  wrongAnswer: z.string().url().optional(),
  /**
   * Played on every button press (apps/frontend/src/shared/ui/PressFlourish.tsx)
   * alongside that button's theme.buttonPressAnimationId flourish. Optional
   * like every other event cue — when unset, ThemeAudioPlayer synthesizes a
   * short click via the Web Audio API instead of staying silent, so presses
   * always have some audible feedback even before a creator uploads one.
   */
  buttonPress: z.string().url().optional(),
  /**
   * The sting that opens the game, played once as the first question goes
   * up. Separate from questionIntro because a show's title music is not
   * the same cue as the one between rounds — playing the long one before
   * every question would be unbearable, and the short one at the start
   * would be an anticlimax.
   */
  gameIntro: z.string().url().optional(),
  /** The shorter sting before every question after the first. */
  questionIntro: z.string().url().optional(),
  /**
   * A looping background track for the whole session — the one sound
   * token that isn't a one-shot event cue, so the Audio Player treats it
   * differently (loop, lower volume, started once unlocked rather than
   * played per-event). A data: URI here (the quiz creator's "upload an
   * mp3" field embeds one) makes the exported quiz file fully
   * self-contained, same as any other sound token.
   */
  background: z.string().url().optional(),
});
export type ThemeSoundTokens = z.infer<typeof themeSoundTokensSchema>;

/**
 * Names a preset from the frontend's Animation Preset Registry
 * (apps/frontend/src/theme/animation-presets.ts) rather than embedding any
 * animation definition here — keeps the theme contract a closed, form-
 * editable set of choices (a dropdown, not a code field) while still
 * leaving room for new presets to be registered in code later without
 * touching this schema. An unrecognized id falls back to the registry's
 * default preset rather than failing validation, so an old theme package
 * never breaks against a newer build that renamed/removed a preset.
 */
export const DEFAULT_BUZZ_IN_ANIMATION_ID = "pulse" as const;

/**
 * Same registry, same fallback contract as buzzInAnimationId above — this
 * one names the preset a button plays once, on press, rather than one that
 * loops while an indicator is mounted (Buzzer/PrimaryButton wire it up via
 * apps/frontend/src/shared/ui/PressFlourish.tsx).
 */
export const DEFAULT_BUTTON_PRESS_ANIMATION_ID = "pulse" as const;

/**
 * Same registry/fallback contract again — this one names the one-shot
 * celebration a client plays whenever any player's score increases
 * (apps/frontend/src/shared/ui/ScoreCelebrationEffect.tsx watches the
 * whole session's playerScores for that, so it fires for every connected
 * client — moderator and players alike — not just whoever answered).
 */
export const DEFAULT_CORRECT_ANSWER_ANIMATION_ID = "confettiBurst" as const;

export const themeSchema = z.object({
  id: z.string().min(1),
  displayName: z.string().min(1),
  colors: themeColorTokensSchema,
  fonts: themeFontTokensSchema,
  sounds: themeSoundTokensSchema.default({}),
  backgroundImageUrl: z.string().url().optional(),
  buzzInAnimationId: z.string().min(1).default(DEFAULT_BUZZ_IN_ANIMATION_ID),
  buttonPressAnimationId: z.string().min(1).default(DEFAULT_BUTTON_PRESS_ANIMATION_ID),
  correctAnswerAnimationId: z.string().min(1).default(DEFAULT_CORRECT_ANSWER_ANIMATION_ID),
});
export type Theme = z.infer<typeof themeSchema>;

/**
 * Ships as the out-of-the-box look for every new quiz, per
 * docs/00-assumptions.md §3.6. It is an ordinary theme package — no
 * special-casing in the rendering engine — just the one selected by default.
 */
export const DEFAULT_THEME_ID = "astra-signal" as const;
