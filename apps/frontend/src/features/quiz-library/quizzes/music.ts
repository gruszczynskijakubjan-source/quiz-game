import {
  GUESS_THE_MUSIC_GAME_MODE_ID,
  guessTheMusicModeConfigSchema,
  type GuessTheMusicAnswerKey,
  type Quiz,
} from "@quiz-game/contracts";

const CLIP_DURATION_MS = 30_000;

function m(audioUrl: string, answer: string, startSeconds = 0): GuessTheMusicAnswerKey {
  return { audioUrl, answer, startSeconds };
}

/**
 * Well-known classical pieces (and the Polish anthem), all public-domain
 * or freely licensed recordings from Wikimedia Commons, played from
 * Wikimedia's servers in their mp3 form so every browser can play them.
 * Authors and licences are listed in picture-credits.md.
 */
const FRAGMENTS: ReadonlyArray<GuessTheMusicAnswerKey> = [
  m(
    "https://upload.wikimedia.org/wikipedia/commons/transcoded/e/e6/Ludwig_van_Beethoven_-_symphony_no._5_in_c_minor%2C_op._67_-_i._allegro_con_brio.ogg/Ludwig_van_Beethoven_-_symphony_no._5_in_c_minor%2C_op._67_-_i._allegro_con_brio.ogg.mp3",
    "Beethoven – V Symfonia",
  ),
  m(
    "https://upload.wikimedia.org/wikipedia/commons/transcoded/1/15/For_Elise_%28F%C3%BCr_Elise%29_Beethoven_JMC_Han.ogg/For_Elise_%28F%C3%BCr_Elise%29_Beethoven_JMC_Han.ogg.mp3",
    "Beethoven – Dla Elizy",
  ),
  m(
    "https://upload.wikimedia.org/wikipedia/commons/transcoded/2/24/Mozart_-_Eine_kleine_Nachtmusik_-_1._Allegro.ogg/Mozart_-_Eine_kleine_Nachtmusik_-_1._Allegro.ogg.mp3",
    "Mozart – Eine kleine Nachtmusik",
  ),
  m(
    "https://upload.wikimedia.org/wikipedia/commons/transcoded/b/bd/Rondo_Alla_Turka.ogg/Rondo_Alla_Turka.ogg.mp3",
    "Mozart – Marsz turecki",
  ),
  m(
    "https://upload.wikimedia.org/wikipedia/commons/transcoded/f/ff/Vivaldi_-_Four_Seasons_1_Spring_mvt_1_Allegro_-_John_Harrison_violin.oga/Vivaldi_-_Four_Seasons_1_Spring_mvt_1_Allegro_-_John_Harrison_violin.oga.mp3",
    "Vivaldi – Wiosna (Cztery pory roku)",
  ),
  m(
    "https://upload.wikimedia.org/wikipedia/commons/transcoded/b/bb/Musopen_-_In_the_Hall_Of_The_Mountain_King.ogg/Musopen_-_In_the_Hall_Of_The_Mountain_King.ogg.mp3",
    "Grieg – W grocie Króla Gór",
  ),
  m(
    "https://upload.wikimedia.org/wikipedia/commons/transcoded/9/91/Ride_of_the_Valkyries.ogg/Ride_of_the_Valkyries.ogg.mp3",
    "Wagner – Cwał Walkirii",
  ),
  m(
    "https://upload.wikimedia.org/wikipedia/commons/1/13/Dance_of_the_Sugar_Plum_Fairies_%28ISRC_USUAN1100270%29.mp3",
    "Czajkowski – Taniec Wieszczki Cukrowej",
  ),
  m(
    "https://upload.wikimedia.org/wikipedia/commons/transcoded/1/14/PDP-CH_-_Philadelphia_Orchestra%2C_Leopold_Stokowski_-_Toccata_and_Fugue_in_D_minor%2C_BWV_565_-_Bach_-_Hmv-d1428-5-0762.flac/PDP-CH_-_Philadelphia_Orchestra%2C_Leopold_Stokowski_-_Toccata_and_Fugue_in_D_minor%2C_BWV_565_-_Bach_-_Hmv-d1428-5-0762.flac.mp3",
    "Bach – Toccata i fuga d-moll",
  ),
  m(
    "https://upload.wikimedia.org/wikipedia/commons/transcoded/7/7d/Jacques_Offenbach_-_Galop_Infernal_from_Orpheus_in_the_Underworld_%28Can_Can%29_%281858%29.ogg/Jacques_Offenbach_-_Galop_Infernal_from_Orpheus_in_the_Underworld_%28Can_Can%29_%281858%29.ogg.mp3",
    "Offenbach – Kankan",
  ),
  m(
    "https://upload.wikimedia.org/wikipedia/commons/transcoded/a/ae/Pachelbel_-_Canon_in_D_major%2C_P._37_%28Guitar%29.ogg/Pachelbel_-_Canon_in_D_major%2C_P._37_%28Guitar%29.ogg.mp3",
    "Pachelbel – Kanon D-dur",
  ),
  m(
    "https://upload.wikimedia.org/wikipedia/commons/transcoded/1/17/Antonin_Dvorak_-_symphony_no._9_in_e_minor_%27from_the_new_world%27%2C_op._95_-_iv._allegro_con_fuoco.ogg/Antonin_Dvorak_-_symphony_no._9_in_e_minor_%27from_the_new_world%27%2C_op._95_-_iv._allegro_con_fuoco.ogg.mp3",
    "Dvořák – Symfonia „Z Nowego Świata”",
  ),
  m(
    "https://upload.wikimedia.org/wikipedia/commons/transcoded/c/cb/A_Midsummer_Night%27s_Dream_Op._61_Wedding_March_%28Mendelssohn%29_European_Archive.ogg/A_Midsummer_Night%27s_Dream_Op._61_Wedding_March_%28Mendelssohn%29_European_Archive.ogg.mp3",
    "Mendelssohn – Marsz weselny",
  ),
  m(
    "https://upload.wikimedia.org/wikipedia/commons/transcoded/e/ea/Hungarian_Dances_-_No._5_in_F_Sharp_Minor_%28Collections_in_piano%29_JMC%2CHan.ogg/Hungarian_Dances_-_No._5_in_F_Sharp_Minor_%28Collections_in_piano%29_JMC%2CHan.ogg.mp3",
    "Brahms – Taniec węgierski nr 5",
  ),
  m(
    "https://upload.wikimedia.org/wikipedia/commons/e/e8/Habanera_%28ISRC_USUAN1100656%29.mp3",
    "Bizet – Habanera (Carmen)",
  ),
  m(
    "https://upload.wikimedia.org/wikipedia/commons/transcoded/9/97/Mazurek_D%C4%85browskiego_%281930%29.ogg/Mazurek_D%C4%85browskiego_%281930%29.ogg.mp3",
    "Mazurek Dąbrowskiego",
  ),
  m(
    "https://upload.wikimedia.org/wikipedia/commons/transcoded/a/a6/Satie_Gymnopedie_No_1_performed_by_Michael_Laucke.flac/Satie_Gymnopedie_No_1_performed_by_Michael_Laucke.flac.mp3",
    "Satie – Gymnopédie nr 1",
  ),
  m(
    "https://upload.wikimedia.org/wikipedia/commons/transcoded/b/be/Clair_de_lune_%28Claude_Debussy%29_Suite_bergamasque.ogg/Clair_de_lune_%28Claude_Debussy%29_Suite_bergamasque.ogg.mp3",
    "Debussy – Światło księżyca",
  ),
  m(
    "https://upload.wikimedia.org/wikipedia/commons/transcoded/c/ce/Handel_-_messiah_-_44_hallelujah.ogg/Handel_-_messiah_-_44_hallelujah.ogg.mp3",
    "Händel – Alleluja (Mesjasz)",
  ),
  m(
    "https://upload.wikimedia.org/wikipedia/commons/transcoded/c/c4/Muriel-Nguyen-Xuan-Chopin-valse-opus64-1.ogg/Muriel-Nguyen-Xuan-Chopin-valse-opus64-1.ogg.mp3",
    "Chopin – Walc minutowy",
  ),
  m(
    "https://upload.wikimedia.org/wikipedia/commons/transcoded/d/db/JOHN_MICHEL_CELLO-SAINT_SAENS_CARNIVAL_OF_ANIMALS_THE_SWAN.ogg/JOHN_MICHEL_CELLO-SAINT_SAENS_CARNIVAL_OF_ANIMALS_THE_SWAN.ogg.mp3",
    "Saint-Saëns – Łabędź",
  ),
];

export function createClassicalMusicQuiz(): Quiz {
  return {
    id: "library-music-classical",
    title: "Zgadnij melodię: klasyka",
    rounds: [
      {
        id: "library-music-classical-round",
        gameModeId: GUESS_THE_MUSIC_GAME_MODE_ID,
        orderIndex: 0,
        modeConfig: guessTheMusicModeConfigSchema.parse({ clipDurationMs: CLIP_DURATION_MS }),
        questions: FRAGMENTS.map((answerKey, index) => ({
          id: `library-music-classical-q${index + 1}`,
          orderIndex: index,
          prompt: "Co to za utwór?",
          answerKey,
        })),
      },
    ],
  };
}

export const CLASSICAL_MUSIC_FRAGMENT_COUNT = FRAGMENTS.length;
