import {
  GUESS_THE_MUSIC_GAME_MODE_ID,
  guessTheMusicModeConfigSchema,
  type Quiz,
} from "@quiz-game/contracts";
import { absoluteAssetUrl } from "../define-library-quiz.js";

const CLIP_DURATION_MS = 30_000;
const PROMPT = "Co to za utwór?";

/** One fragment: its file in public/music/<folder>/ (without .mp3) and the right answer. */
export type LocalMusicTrack = readonly [file: string, answer: string];

export interface LocalMusicQuizDefinition {
  readonly id: string;
  readonly title: string;
  /** The folder under apps/frontend/public/music the fragments live in. */
  readonly folder: string;
  readonly tracks: ReadonlyArray<LocalMusicTrack>;
}

/**
 * A guess-the-music quiz played from the app's own clips: each one already
 * cut to its recognisable 30 seconds and loudness-matched, so every
 * fragment starts at 0 and the round works offline.
 */
export function buildLocalMusicQuiz(definition: LocalMusicQuizDefinition): Quiz {
  return {
    id: definition.id,
    title: definition.title,
    rounds: [
      {
        id: `${definition.id}-round`,
        gameModeId: GUESS_THE_MUSIC_GAME_MODE_ID,
        orderIndex: 0,
        modeConfig: guessTheMusicModeConfigSchema.parse({ clipDurationMs: CLIP_DURATION_MS }),
        questions: definition.tracks.map(([file, answer], index) => ({
          id: `${definition.id}-q${index + 1}`,
          orderIndex: index,
          prompt: PROMPT,
          answerKey: {
            audioUrl: absoluteAssetUrl(`/music/${definition.folder}/${file}.mp3`),
            answer,
            startSeconds: 0,
          },
        })),
      },
    ],
  };
}
