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
});
export type ThemeSoundTokens = z.infer<typeof themeSoundTokensSchema>;

export const themeSchema = z.object({
  id: z.string().min(1),
  displayName: z.string().min(1),
  colors: themeColorTokensSchema,
  fonts: themeFontTokensSchema,
  sounds: themeSoundTokensSchema.default({}),
  backgroundImageUrl: z.string().url().optional(),
});
export type Theme = z.infer<typeof themeSchema>;

/**
 * Ships as the out-of-the-box look for every new quiz, per
 * docs/00-assumptions.md §3.6. It is an ordinary theme package — no
 * special-casing in the rendering engine — just the one selected by default.
 */
export const DEFAULT_THEME_ID = "astra-signal" as const;
