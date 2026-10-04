import {
  CHRONICLE_THEME_ID,
  COLD_CASE_FILES_THEME_ID,
  NEON_ARCADE_THEME_ID,
  WIZARDING_ACADEMY_THEME_ID,
  astraSignalTheme,
  findBuiltInTheme,
  type Quiz,
  type Theme,
} from "@quiz-game/contracts";
import { createDemoFamiliadaQuiz } from "../lobby/demo-familiada-quiz.js";
import { buildLibraryQuiz, type LibraryQuizDefinition } from "./define-library-quiz.js";
import { harryPotterQuiz } from "./quizzes/harry-potter.js";
import { gamesQuiz } from "./quizzes/games.js";
import { fantasyQuiz } from "./quizzes/fantasy.js";
import { cinemaQuiz } from "./quizzes/cinema.js";
import { programmingQuiz } from "./quizzes/programming.js";
import { generalQuiz } from "./quizzes/general.js";

/**
 * The predefined quizzes a moderator can start a game with, or swap to
 * mid-session — offered from the "choose a quiz" dialog in the lobby and
 * from the top-bar "load a different quiz" dialog.
 *
 * Each is paired with the theme that suits it. Familiada has none: it
 * brings its own set and takes the page over while it runs.
 */
export interface LibraryEntry {
  readonly id: string;
  readonly title: string;
  readonly summary: string;
  /** Emoji shown on the entry's card in the picker. */
  readonly icon: string;
  readonly theme: Theme | null;
  readonly createQuiz: () => Quiz;
}

const STANDARD_SUMMARY =
  "20 pytań od łatwych do trudnych · 10 obrazków rozmazanych · 10 pikselowych";

function themeFor(themeId: string): Theme {
  return findBuiltInTheme(themeId) ?? astraSignalTheme;
}

function libraryEntry(definition: LibraryQuizDefinition, icon: string, theme: Theme): LibraryEntry {
  return {
    id: definition.id,
    title: definition.title,
    summary: STANDARD_SUMMARY,
    icon,
    theme,
    createQuiz: () => buildLibraryQuiz(definition),
  };
}

export const QUIZ_LIBRARY: ReadonlyArray<LibraryEntry> = [
  libraryEntry(harryPotterQuiz, "⚡", themeFor(WIZARDING_ACADEMY_THEME_ID)),
  libraryEntry(gamesQuiz, "🎮", themeFor(NEON_ARCADE_THEME_ID)),
  libraryEntry(fantasyQuiz, "🐉", themeFor(CHRONICLE_THEME_ID)),
  libraryEntry(cinemaQuiz, "🎬", themeFor(COLD_CASE_FILES_THEME_ID)),
  libraryEntry(programmingQuiz, "💻", astraSignalTheme),
  libraryEntry(generalQuiz, "🌍", astraSignalTheme),
  {
    id: "library-familiada",
    title: "Familiada",
    summary: "5 pytań ankietowych · pojedynek, przejęcie, studio teleturnieju",
    icon: "📺",
    theme: null,
    createQuiz: createDemoFamiliadaQuiz,
  },
];
