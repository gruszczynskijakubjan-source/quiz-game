import { p, q, type LibraryQuizDefinition } from "../define-library-quiz.js";

/** Ordered easy → medium → hard: questions 1–7 easy, 8–14 medium, 15–20 hard. */
export const gamesQuiz: LibraryQuizDefinition = {
  id: "library-games",
  title: "Gry wideo",
  pictureBackdrop: ["#1a0b3d", "#c4148a"],
  questions: [
    // Łatwe
    q("Jak nazywa się hydraulik w czerwonej czapce z literą M?", "Mario", [
      "Luigi",
      "Wario",
      "Toad",
    ]),
    q("Jakiego koloru jest jeż Sonic?", "Niebieskiego", ["Czerwonego", "Zielonego", "Żółtego"]),
    q("W której grze układa się spadające klocki w linie?", "Tetris", ["Pac-Man", "Pong", "Snake"]),
    q("Która firma produkuje konsole PlayStation?", "Sony", ["Microsoft", "Nintendo", "Sega"]),
    q("Jak nazywa się żółty elektryczny Pokémon, maskotka serii?", "Pikachu", [
      "Bulbasaur",
      "Charmander",
      "Squirtle",
    ]),
    q("W której grze buduje się świat z sześciennych bloków?", "Minecraft", [
      "Roblox",
      "Terraria",
      "Fortnite",
    ]),
    q("Jak ma na imię wiedźmin, główny bohater gier CD Projekt RED?", "Geralt", [
      "Vesemir",
      "Lambert",
      "Eskel",
    ]),
    // Średnie
    q("Które polskie studio stworzyło „Wiedźmina 3: Dziki Gon”?", "CD Projekt RED", [
      "Techland",
      "People Can Fly",
      "11 bit studios",
    ]),
    q("Jak nazywa się główny bohater serii Halo?", "Master Chief", [
      "Marcus Fenix",
      "Doomguy",
      "Gordon Freeman",
    ]),
    q("Jak ma na imię księżniczka, którą ratuje Mario?", "Peach", ["Daisy", "Zelda", "Rosalina"]),
    q("Która gra Techlandu łączy parkour z miastem pełnym zombie?", "Dying Light", [
      "Dead Island",
      "Call of Juarez",
      "Chrome",
    ]),
    q("Jak nazywa się seria gier, w której Link ratuje królestwo Hyrule?", "The Legend of Zelda", [
      "Metroid",
      "Final Fantasy",
      "Kingdom Hearts",
    ]),
    q("Jak nazywa się bohaterka serii Tomb Raider?", "Lara Croft", [
      "Jill Valentine",
      "Aloy",
      "Bayonetta",
    ]),
    q(
      "Która konsola Nintendo z 2017 roku działa jako przenośna i stacjonarna?",
      "Nintendo Switch",
      ["Wii U", "Nintendo 3DS", "GameCube"],
    ),
    // Trudne
    q("W którym roku zadebiutował automat z grą Pac-Man?", "1980", ["1975", "1985", "1990"]),
    q("Jak nazywała się gra Atari z 1972 roku, która rozkręciła rynek automatów?", "Pong", [
      "Asteroids",
      "Breakout",
      "Space Invaders",
    ]),
    q("Jak nazywa się podwodne miasto z gry BioShock?", "Rapture", [
      "Columbia",
      "Midgar",
      "City 17",
    ]),
    q("Kto jest twórcą serii Metal Gear?", "Hideo Kojima", [
      "Shigeru Miyamoto",
      "Hidetaka Miyazaki",
      "Yu Suzuki",
    ]),
    q("W której grze pada słynne zdanie „The cake is a lie”?", "Portal", [
      "Half-Life 2",
      "BioShock",
      "Fallout 3",
    ]),
    q("Jak nazywa się łowczyni nagród w kombinezonie, bohaterka serii Metroid?", "Samus Aran", [
      "Chell",
      "Aloy",
      "Bayonetta",
    ]),
  ],
  blurPictures: [
    p("🎮", "Pad do gier"),
    p("👾", "Kosmita z gry (Space Invaders)"),
    p("🍄", "Grzybek (Super Mario)"),
    p("🕹️", "Joystick"),
    p("👻", "Duszek (Pac-Man)"),
    p("💣", "Bomba (Bomberman)"),
    p("🦔", "Jeż (Sonic)"),
    p("🐢", "Żółw (Koopa z Mario)"),
    p("💎", "Diament (Minecraft)"),
    p("🏆", "Puchar"),
  ],
  mosaicPictures: [
    p("🏎️", "Bolid wyścigowy"),
    p("⚔️", "Skrzyżowane miecze"),
    p("🛡️", "Tarcza"),
    p("🪙", "Moneta"),
    p("⭐", "Gwiazdka"),
    p("🧟", "Zombie"),
    p("🚀", "Rakieta"),
    p("🎲", "Kostka do gry"),
    p("🐦", "Ptak (Angry Birds)"),
    p("♟️", "Pionek szachowy"),
  ],
};
