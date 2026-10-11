import type { LocalMusicQuizDefinition } from "./local-music-quiz.js";

/**
 * Themes and soundtrack fragments from games popular in Poland over the
 * last twenty years (and the retro classics everyone still hums), cut to
 * their best-known 30 seconds. Kept in public/music/games for this
 * private game only — not to be published.
 */
export const gameMusicQuiz: LocalMusicQuizDefinition = {
  id: "library-music-games",
  title: "Zgadnij melodię: gry",
  folder: "games",
  tracks: [
    ["wiedzmin3", "Wiedźmin 3: Dziki Gon"],
    ["gothic", "Gothic"],
    ["cyberpunk", "Cyberpunk 2077"],
    ["mafia", "Mafia"],
    ["dying-light", "Dying Light"],
    ["frostpunk", "Frostpunk"],
    ["metin2", "Metin2"],
    ["gta-sa", "GTA: San Andreas"],
    ["gta-vc", "GTA: Vice City"],
    ["gta4", "GTA IV"],
    ["minecraft", "Minecraft"],
    ["skyrim", "The Elder Scrolls V: Skyrim"],
    ["wow", "World of Warcraft"],
    ["diablo2", "Diablo II"],
    ["heroes3", "Heroes of Might and Magic III"],
    ["aoe2", "Age of Empires II"],
    ["sims", "The Sims"],
    ["lol", "League of Legends"],
    ["cs", "Counter-Strike"],
    ["mw2", "Call of Duty: Modern Warfare 2"],
    ["halo", "Halo"],
    ["doom", "Doom"],
    ["ac2", "Assassin's Creed II"],
    ["tlou", "The Last of Us"],
    ["portal", "Portal"],
    ["undertale", "Undertale"],
    ["hollow-knight", "Hollow Knight"],
    ["ets2", "Euro Truck Simulator 2"],
    ["mario", "Super Mario Bros."],
    ["tetris", "Tetris"],
    ["pokemon", "Pokémon"],
    ["zelda", "The Legend of Zelda"],
    ["sonic", "Sonic the Hedgehog"],
    ["pacman", "Pac-Man"],
    ["crash", "Crash Bandicoot"],
    ["mortal-kombat", "Mortal Kombat"],
    ["street-fighter", "Street Fighter II"],
    ["angry-birds", "Angry Birds"],
    ["pvz", "Plants vs. Zombies"],
    ["subway-surfers", "Subway Surfers"],
  ],
};
