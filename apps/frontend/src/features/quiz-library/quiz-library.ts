import {
  CHRISTMAS_EVE_THEME_ID,
  CHRONICLE_THEME_ID,
  COLD_CASE_FILES_THEME_ID,
  NEON_ARCADE_THEME_ID,
  TOON_CITY_THEME_ID,
  WIZARDING_ACADEMY_THEME_ID,
  astraSignalTheme,
  findBuiltInTheme,
  type Quiz,
  type Theme,
} from "@quiz-game/contracts";
import { buildLibraryQuiz, type LibraryQuizDefinition } from "./define-library-quiz.js";
import { harryPotterQuiz } from "./quizzes/harry-potter.js";
import { gamesQuiz } from "./quizzes/games.js";
import { fantasyQuiz } from "./quizzes/fantasy.js";
import { cinemaQuiz } from "./quizzes/cinema.js";
import { programmingQuiz } from "./quizzes/programming.js";
import { generalQuiz } from "./quizzes/general.js";
import { cartoonsQuiz } from "./quizzes/cartoons.js";
import { christmasQuiz } from "./quizzes/christmas.js";
import { CLASSICAL_MUSIC_FRAGMENT_COUNT, createClassicalMusicQuiz } from "./quizzes/music.js";
import { buildLocalMusicQuiz, type LocalMusicQuizDefinition } from "./quizzes/local-music-quiz.js";
import { gameMusicQuiz } from "./quizzes/game-music.js";
import { filmMusicQuiz } from "./quizzes/film-music.js";
import { cartoonMusicQuiz } from "./quizzes/cartoon-music.js";
import { FAMILIADA_BOARD_COUNT, createFamiliadaLibraryQuiz } from "./quizzes/familiada.js";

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
  readonly theme: Theme | null;
  readonly createQuiz: () => Quiz;
}

function standardSummary(definition: LibraryQuizDefinition): string {
  const questions = `${definition.questions.length} pytań od łatwych do trudnych`;
  const pictures =
    definition.blurPictures.length > 0
      ? ` · ${definition.blurPictures.length} obrazków rozmazanych · ${definition.mosaicPictures.length} pikselowych`
      : "";
  return questions + pictures;
}

function themeFor(themeId: string): Theme {
  return findBuiltInTheme(themeId) ?? astraSignalTheme;
}

function libraryEntry(definition: LibraryQuizDefinition, theme: Theme): LibraryEntry {
  return {
    id: definition.id,
    title: definition.title,
    summary: standardSummary(definition),
    theme,
    createQuiz: () => buildLibraryQuiz(definition),
  };
}

function musicEntry(definition: LocalMusicQuizDefinition, theme: Theme): LibraryEntry {
  return {
    id: definition.id,
    title: definition.title,
    summary: `${definition.tracks.length} fragmentów · 30 s na utwór`,
    theme,
    createQuiz: () => buildLocalMusicQuiz(definition),
  };
}

export const QUIZ_LIBRARY: ReadonlyArray<LibraryEntry> = [
  libraryEntry(harryPotterQuiz, themeFor(WIZARDING_ACADEMY_THEME_ID)),
  libraryEntry(gamesQuiz, themeFor(NEON_ARCADE_THEME_ID)),
  libraryEntry(fantasyQuiz, themeFor(CHRONICLE_THEME_ID)),
  libraryEntry(cinemaQuiz, themeFor(COLD_CASE_FILES_THEME_ID)),
  libraryEntry(programmingQuiz, astraSignalTheme),
  libraryEntry(generalQuiz, astraSignalTheme),
  libraryEntry(cartoonsQuiz, themeFor(TOON_CITY_THEME_ID)),
  libraryEntry(christmasQuiz, themeFor(CHRISTMAS_EVE_THEME_ID)),
  {
    id: "library-music-classical",
    title: "Zgadnij melodię: klasyka",
    summary: `${CLASSICAL_MUSIC_FRAGMENT_COUNT} fragmentów muzyki klasycznej · 30 s na utwór`,
    theme: themeFor(CHRONICLE_THEME_ID),
    createQuiz: createClassicalMusicQuiz,
  },
  musicEntry(gameMusicQuiz, themeFor(NEON_ARCADE_THEME_ID)),
  musicEntry(filmMusicQuiz, themeFor(COLD_CASE_FILES_THEME_ID)),
  musicEntry(cartoonMusicQuiz, themeFor(TOON_CITY_THEME_ID)),
  {
    id: "library-familiada",
    title: "Familiada",
    summary: `${FAMILIADA_BOARD_COUNT} prawdziwych ankiet z teleturnieju · losowa kolejność`,
    theme: null,
    createQuiz: () => createFamiliadaLibraryQuiz(),
  },
];
