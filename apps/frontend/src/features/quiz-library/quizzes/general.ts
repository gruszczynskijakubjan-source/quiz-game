import { p, q, type LibraryQuizDefinition } from "../define-library-quiz.js";

/** Ordered easy → medium → hard: questions 1–7 easy, 8–14 medium, 15–20 hard. */
export const generalQuiz: LibraryQuizDefinition = {
  id: "library-general",
  title: "Wiedza ogólna",
  questions: [
    // Łatwe
    q("Ile nóg ma pająk?", "Osiem", ["Sześć", "Dziesięć", "Dwanaście"]),
    q("Która planeta jest najbliżej Słońca?", "Merkury", ["Wenus", "Mars", "Ziemia"]),
    q("Który ocean jest największy?", "Spokojny", ["Atlantycki", "Indyjski", "Arktyczny"]),
    q("W którym roku Polska wstąpiła do Unii Europejskiej?", "2004", ["1999", "2007", "2001"]),
    q("W którym roku upadł mur berliński?", "1989", ["1991", "1987", "1990"]),
    q("Kto był pierwszym koronowanym królem Polski?", "Bolesław Chrobry", [
      "Mieszko I",
      "Kazimierz Wielki",
      "Władysław Łokietek",
    ]),
    q("Który kraj podarował Stanom Zjednoczonym Statuę Wolności?", "Francja", [
      "Wielka Brytania",
      "Hiszpania",
      "Włochy",
    ]),
    // Średnie
    q("Jaka jest w przybliżeniu prędkość światła w próżni?", "300 000 km/s", [
      "150 000 km/s",
      "30 000 km/s",
      "3 000 000 km/s",
    ]),
    q("Który szczyt jest drugim co do wysokości na świecie?", "K2", [
      "Kangczendzonga",
      "Lhotse",
      "Makalu",
    ]),
    q("Który kraj ma obecnie najwięcej mieszkańców?", "Indie", ["Chiny", "USA", "Indonezja"]),
    q("Którego gazu jest najwięcej w atmosferze Ziemi?", "Azotu", [
      "Tlenu",
      "Dwutlenku węgla",
      "Argonu",
    ]),
    q("Jaki jest jedyny ssak zdolny do aktywnego lotu?", "Nietoperz", [
      "Lotopałanka",
      "Polatucha",
      "Kolugo",
    ]),
    q("Który polski noblista dostał nagrodę za powieść „Chłopi”?", "Władysław Reymont", [
      "Henryk Sienkiewicz",
      "Czesław Miłosz",
      "Wisława Szymborska",
    ]),
    q("W którym pałacu podpisano traktat kończący I wojnę światową z Niemcami?", "W Wersalskim", [
      "W Schönbrunn",
      "W Buckingham",
      "W Sanssouci",
    ]),
    // Trudne
    q("Ile serc ma ośmiornica?", "Trzy", ["Jedno", "Dwa", "Osiem"]),
    q("Ile stref czasowych obejmuje Rosja?", "11", ["7", "9", "13"]),
    q("Jak nazywa się najwyższy wodospad świata?", "Salto Ángel", [
      "Niagara",
      "Wodospad Wiktorii",
      "Iguazú",
    ]),
    q("Ile lat naprawdę trwała wojna stuletnia?", "116", ["100", "99", "130"]),
    q("Które państwo ma najdłuższą linię brzegową?", "Kanada", ["Rosja", "Australia", "Norwegia"]),
    q("Ile państw Unii Europejskiej używa euro (stan na 2026 rok)?", "21", ["15", "24", "27"]),
  ],
  blurPictures: [
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b7/Paris_-_The_Eiffel_Tower_in_spring_-_2307.jpg/960px-Paris_-_The_Eiffel_Tower_in_spring_-_2307.jpg",
      "Wieża Eiffla",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9f/Statue_of_liberty_front.jpg/960px-Statue_of_liberty_front.jpg",
      "Statua Wolności",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/97/The_Earth_seen_from_Apollo_17.jpg/960px-The_Earth_seen_from_Apollo_17.jpg",
      "Ziemia",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2d/Sri_Lankan_elephant_%28Elephas_maximus_maximus%29_female_and_young_6.jpg/960px-Sri_Lankan_elephant_%28Elephas_maximus_maximus%29_female_and_young_6.jpg",
      "Słoń",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/89/Three_giraffes_01.jpg/960px-Three_giraffes_01.jpg",
      "Żyrafa",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d5/L%26B_Spumoni_Gardens_pizza_%2841436%29.jpg/960px-L%26B_Spumoni_Gardens_pizza_%2841436%29.jpg",
      "Pizza",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ee/A_luthier_at_work_on_a_violin_02.jpg/960px-A_luthier_at_work_on_a_violin_02.jpg",
      "Skrzypce",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/45/Anchor_of_the_Rio_Tagus_%28ship%2C_1979%29%2C_S%C3%A8te_cf01.jpg/960px-Anchor_of_the_Rio_Tagus_%28ship%2C_1979%29%2C_S%C3%A8te_cf01.jpg",
      "Kotwica",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8e/Landscape_with_rainbow_and_the_Old_Bridge_over_the_Nam_Khan_river_in_Luang_Prabang_Laos.jpg/960px-Landscape_with_rainbow_and_the_Old_Bridge_over_the_Nam_Khan_river_in_Luang_Prabang_Laos.jpg",
      "Tęcza",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f3/Halley_Emperor_Penguin_Colony_in_1999.jpg/960px-Halley_Emperor_Penguin_Colony_in_1999.jpg",
      "Pingwin",
    ),
  ],
  mosaicPictures: [
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/91/Rapa_Nui%2C_Rano_Raraku.JPG/960px-Rapa_Nui%2C_Rano_Raraku.JPG",
      "Posągi moai (Wyspa Wielkanocna)",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a2/View_towards_Mount_Fuji_from_Arakurayama_Sengen_Park_in_Fujiyoshida%2C_Yamanashi%2C_Japan%2C_2024_May_-_2.jpg/960px-View_towards_Mount_Fuji_from_Arakurayama_Sengen_Park_in_Fujiyoshida%2C_Yamanashi%2C_Japan%2C_2024_May_-_2.jpg",
      "Wulkan",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/60/Compass-floating_needle_on_water.jpg/960px-Compass-floating_needle_on_water.jpg",
      "Kompas",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8f/Classic_alarm_clock_20180513.jpg/960px-Classic_alarm_clock_20180513.jpg",
      "Budzik",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6b/005c_Greater_flamingos_courtship_display_in_the_Camargue_during_mating_season_Photo_by_Giles_Laurent.jpg/960px-005c_Greater_flamingos_courtship_display_in_the_Camargue_during_mating_season_Photo_by_Giles_Laurent.jpg",
      "Flaming",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/33/The_camel_driver_and_the_dromedary.jpg/960px-The_camel_driver_and_the_dromedary.jpg",
      "Wielbłąd",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/05/Maple_leaf_held_up_in_autumn%2C_Vieux-Limoilou.jpg/960px-Maple_leaf_held_up_in_autumn%2C_Vieux-Limoilou.jpg",
      "Liść klonu",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/aa/Brezel_mit_L%C3%B6wen_20230129_HOF08614_RAW-Export.png/960px-Brezel_mit_L%C3%B6wen_20230129_HOF08614_RAW-Export.png",
      "Precel",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/36/Parked_bicycle_with_graffitied_building_facade_and_doors_in_Amsterdam.jpg/960px-Parked_bicycle_with_graffitied_building_facade_and_doors_in_Amsterdam.jpg",
      "Rower",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/ff/Looking_up_at_a_large_Christmas_tree.jpg/960px-Looking_up_at_a_large_Christmas_tree.jpg",
      "Choinka",
    ),
  ],
};
