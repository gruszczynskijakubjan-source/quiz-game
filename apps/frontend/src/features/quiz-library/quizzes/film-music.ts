import type { LocalMusicQuizDefinition } from "./local-music-quiz.js";

/**
 * Themes from cult films — mostly from the official soundtrack releases — and Polish
 * classics, cut to their best-known 30 seconds. Kept in public/music/films for this private game only — not to be
 * published.
 */
export const filmMusicQuiz: LocalMusicQuizDefinition = {
  id: "library-music-films",
  title: "Zgadnij melodię: filmy",
  folder: "films",
  tracks: [
    ["star-wars", "Gwiezdne wojny"],
    ["imperial-march", "Gwiezdne wojny (Marsz Imperialny)"],
    ["indiana-jones", "Indiana Jones"],
    ["jurassic-park", "Park Jurajski"],
    ["jaws", "Szczęki"],
    ["et", "E.T."],
    ["harry-potter", "Harry Potter"],
    ["lotr", "Władca Pierścieni"],
    ["pirates", "Piraci z Karaibów"],
    ["titanic", "Titanic"],
    ["godfather", "Ojciec chrzestny"],
    ["back-to-future", "Powrót do przyszłości"],
    ["terminator", "Terminator"],
    ["rocky", "Rocky"],
    ["james-bond", "James Bond"],
    ["pink-panther", "Różowa Pantera"],
    ["good-bad-ugly", "Dobry, zły i brzydki"],
    ["ghostbusters", "Pogromcy duchów"],
    ["matrix", "Matrix"],
    ["inception", "Incepcja"],
    ["forrest-gump", "Forrest Gump"],
    ["home-alone", "Kevin sam w domu"],
    ["avengers", "Avengers"],
    ["psycho", "Psychoza"],
    ["exorcist", "Egzorcysta"],
    ["top-gun", "Top Gun"],
    ["beverly-hills", "Gliniarz z Beverly Hills"],
    ["pulp-fiction", "Pulp Fiction"],
    ["mis", "Miś"],
    ["vabank", "Vabank"],
    ["ogniem-mieczem", "Ogniem i mieczem"],
    ["schindler", "Lista Schindlera"],
    ["odyseja-kosmiczna", "2001: Odyseja kosmiczna"],
    ["frozen", "Kraina lodu"],
    ["mission-impossible", "Mission: Impossible"],
    ["gladiator", "Gladiator"],
    ["lion-king", "Król Lew"],
    ["halloween", "Halloween"],
    ["interstellar", "Interstellar"],
  ],
};
