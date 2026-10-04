import { p, q, type LibraryQuizDefinition } from "../define-library-quiz.js";

/** Ordered easy → medium → hard: questions 1–7 easy, 8–14 medium, 15–20 hard. */
export const gamesQuiz: LibraryQuizDefinition = {
  id: "library-games",
  title: "Gry wideo",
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
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d1/GameCube-Set.jpg/960px-GameCube-Set.jpg",
      "Pad do gier",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/96/Idolmaster_arcade_cabinets_cropped.jpg/960px-Idolmaster_arcade_cabinets_cropped.jpg",
      "Automaty do gier (salon arcade)",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/03/Fly_Agaric_mushroom_04.jpg/960px-Fly_Agaric_mushroom_04.jpg",
      "Grzybek (Super Mario)",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2d/Atari_joystick_%2817335934306%29.jpg/960px-Atari_joystick_%2817335934306%29.jpg",
      "Joystick",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/98/Nintendo-Game-Boy-Advance-Milky-Blue-FL.jpg/960px-Nintendo-Game-Boy-Advance-Milky-Blue-FL.jpg",
      "Game Boy",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/40/Chess_game_Staunton_No._6_perfil_view_8.jpg/960px-Chess_game_Staunton_No._6_perfil_view_8.jpg",
      "Szachy",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9a/Erinaceus_europaeus_in_Avesta_07.jpg/960px-Erinaceus_europaeus_in_Avesta_07.jpg",
      "Jeż (Sonic)",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a3/Green_sea_turtle_%28Chelonia_mydas%29_Moorea.jpg/960px-Green_sea_turtle_%28Chelonia_mydas%29_Moorea.jpg",
      "Żółw (Koopa z Mario)",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/20/Round_Brilliant_Cut_Diamond.jpg/960px-Round_Brilliant_Cut_Diamond.jpg",
      "Diament (Minecraft)",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5c/Silver_trophy_cup_detail_%2823526753940%29.jpg/960px-Silver_trophy_cup_detail_%2823526753940%29.jpg",
      "Puchar",
    ),
  ],
  mosaicPictures: [
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0c/Elva_racing_cars_Formula_Junior_%281959%29_Solitude_Revival_2022_1X7A0066.jpg/960px-Elva_racing_cars_Formula_Junior_%281959%29_Solitude_Revival_2022_1X7A0066.jpg",
      "Bolid wyścigowy",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/57/Bronze_swords-MGR_Lyon-IMG_9734.jpg/960px-Bronze_swords-MGR_Lyon-IMG_9734.jpg",
      "Miecze",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/39/Heater_shield_diapered%281765%29.jpg/960px-Heater_shield_diapered%281765%29.jpg",
      "Tarcza",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c6/Dogecoin_gold_coin_with_euro_coins_wood_background_2_-_tails.jpg/960px-Dogecoin_gold_coin_with_euro_coins_wood_background_2_-_tails.jpg",
      "Monety",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/65/Frontalansicht_Mainboard_NES_NESE-001_HOF06378.png/960px-Frontalansicht_Mainboard_NES_NESE-001_HOF06378.png",
      "Konsola Nintendo (NES)",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a1/Rubik%27s_cube%2C_CN_II.jpg/960px-Rubik%27s_cube%2C_CN_II.jpg",
      "Kostka Rubika",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7d/GRACE-FO_Launch_%28NHQ201805220019%29.jpg/960px-GRACE-FO_Launch_%28NHQ201805220019%29.jpg",
      "Rakieta",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2f/W%C3%BCrfel%2C_gemischt_--_2021_--_5577.jpg/960px-W%C3%BCrfel%2C_gemischt_--_2021_--_5577.jpg",
      "Kości do gry",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ee/Red-winged_blackbirds_and_northern_cardinal_at_frozen_food_on_22_January_2025.jpg/960px-Red-winged_blackbirds_and_northern_cardinal_at_frozen_food_on_22_January_2025.jpg",
      "Ptak (Angry Birds)",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f7/Winter_2004_DreamHack_LAN_Party.jpg/960px-Winter_2004_DreamHack_LAN_Party.jpg",
      "Komputery (LAN party)",
    ),
  ],
};
