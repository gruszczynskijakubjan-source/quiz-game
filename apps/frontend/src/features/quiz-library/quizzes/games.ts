import { p, q, type LibraryQuizDefinition } from "../define-library-quiz.js";

/** Ordered easy → medium → hard: questions 1–7 easy, 8–14 medium, 15–20 hard. */
export const gamesQuiz: LibraryQuizDefinition = {
  id: "library-games",
  title: "Gry wideo",
  questions: [
    // Łatwe
    q("Jak ma na imię księżniczka, którą ratuje Mario?", "Peach", ["Daisy", "Zelda", "Rosalina"]),
    q("Jak nazywa się główny bohater serii Halo?", "Master Chief", [
      "Marcus Fenix",
      "Doomguy",
      "Gordon Freeman",
    ]),
    q("Jak nazywa się seria gier, w której Link ratuje królestwo Hyrule?", "The Legend of Zelda", [
      "Metroid",
      "Final Fantasy",
      "Kingdom Hearts",
    ]),
    q("Jak nazywała się gra Atari z 1972 roku, która rozkręciła rynek automatów?", "Pong", [
      "Asteroids",
      "Breakout",
      "Space Invaders",
    ]),
    q("Jak nazywa się główny bohater Red Dead Redemption 2?", "Arthur Morgan", [
      "John Marston",
      "Dutch van der Linde",
      "Micah Bell",
    ]),
    q(
      "Jak nazywa się bohater GTA: San Andreas, który wraca do Grove Street?",
      "Carl „CJ” Johnson",
      ["Tommy Vercetti", "Niko Bellic", "Franklin Clinton"],
    ),
    q(
      "Co przydarzyło się strażnikom w Skyrim, którzy „kiedyś byli poszukiwaczami przygód”?",
      "Dostali strzałę w kolano",
      ["Zjadł ich smok", "Zgubili miecz", "Ożenili się"],
    ),
    // Średnie
    q("Która gra Techlandu łączy parkour z miastem pełnym zombie?", "Dying Light", [
      "Dead Island",
      "Call of Juarez",
      "Chrome",
    ]),
    q("Jak nazywa się podwodne miasto z gry BioShock?", "Rapture", [
      "Columbia",
      "Midgar",
      "City 17",
    ]),
    q("Jak ma na imię syn Kratosa w God of War (2018)?", "Atreus", ["Baldur", "Mimir", "Ares"]),
    q("Czyj cyfrowy engram zamieszkuje głowę V w Cyberpunku 2077?", "Johnny'ego Silverhanda", [
      "Jackiego Wellesa",
      "Adama Smashera",
      "Dextera DeShawna",
    ]),
    q("Której bossce z Elden Ring dotyczy mem „Let me solo her”?", "Malenia", [
      "Rennala",
      "Ranni",
      "Morgott",
    ]),
    q("Która korporacja stworzyła T-wirusa w Resident Evil?", "Umbrella", [
      "Aperture Science",
      "Black Mesa",
      "Abstergo",
    ]),
    q(
      "Która gra 11 bit studios pokazuje wojnę oczami cywilów w oblężonym mieście?",
      "This War of Mine",
      ["Frostpunk", "Anomaly", "The Alters"],
    ),
    // Trudne
    q("Pod jakim imieniem Mario zadebiutował w Donkey Kongu (1981)?", "Jumpman", [
      "Mr. Video",
      "Plumber",
      "Hero",
    ]),
    q(
      "Jakim zaskoczeniem kończył się pierwszy Metroid (1986)?",
      "Pod kombinezonem kryła się kobieta",
      ["Bohater był robotem", "Bohater był klonem Ridleya", "Cała gra była snem"],
    ),
    q("Kim dla Solid Snake'a jest Big Boss?", "„Ojcem” — Snake jest jego klonem", [
      "Starszym bratem",
      "Mentorem bez więzów krwi",
      "Synem",
    ]),
    q("Do jakiej rasy należy Garrus Vakarian z Mass Effect?", "Turianie", [
      "Asari",
      "Kroganie",
      "Salarianie",
    ]),
    q("Kim z zawodu jest Gordon Freeman?", "Fizykiem teoretycznym", [
      "Inżynierem wojskowym",
      "Lekarzem",
      "Chemikiem",
    ]),
    q("Który Pokémon ma numer 001 w Pokédeksie?", "Bulbasaur", ["Pikachu", "Mew", "Charmander"]),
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
