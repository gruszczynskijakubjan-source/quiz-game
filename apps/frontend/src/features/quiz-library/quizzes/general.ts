import { p, q, type LibraryQuizDefinition } from "../define-library-quiz.js";

/** Ordered easy → medium → hard: questions 1–7 easy, 8–14 medium, 15–20 hard. */
export const generalQuiz: LibraryQuizDefinition = {
  id: "library-general",
  title: "Wiedza ogólna",
  pictureBackdrop: ["#0d1f2d", "#2e6b5e"],
  questions: [
    // Łatwe
    q("Jaka jest stolica Polski?", "Warszawa", ["Kraków", "Gdańsk", "Poznań"]),
    q("Ile jest kontynentów na Ziemi?", "Siedem", ["Pięć", "Sześć", "Osiem"]),
    q("Jaka jest najdłuższa rzeka Polski?", "Wisła", ["Odra", "Warta", "Bug"]),
    q("Ile nóg ma pająk?", "Osiem", ["Sześć", "Dziesięć", "Dwanaście"]),
    q("Która planeta jest najbliżej Słońca?", "Merkury", ["Wenus", "Mars", "Ziemia"]),
    q("Kto napisał „Pana Tadeusza”?", "Adam Mickiewicz", [
      "Juliusz Słowacki",
      "Henryk Sienkiewicz",
      "Bolesław Prus",
    ]),
    q("Który ocean jest największy?", "Spokojny", ["Atlantycki", "Indyjski", "Arktyczny"]),
    // Średnie
    q("Jaki symbol chemiczny ma złoto?", "Au", ["Ag", "Zł", "Gd"]),
    q("W którym roku Polska wstąpiła do Unii Europejskiej?", "2004", ["1999", "2007", "2001"]),
    q("Kto namalował „Mona Lisę”?", "Leonardo da Vinci", [
      "Michał Anioł",
      "Rafael",
      "Sandro Botticelli",
    ]),
    q("Jakie jest najmniejsze państwo świata?", "Watykan", [
      "Monako",
      "San Marino",
      "Liechtenstein",
    ]),
    q("W którym roku upadł mur berliński?", "1989", ["1991", "1987", "1990"]),
    q("Ile Nagród Nobla zdobyła Maria Skłodowska-Curie?", "Dwie", ["Jedną", "Trzy", "Cztery"]),
    q("Kto był pierwszym koronowanym królem Polski?", "Bolesław Chrobry", [
      "Mieszko I",
      "Kazimierz Wielki",
      "Władysław Łokietek",
    ]),
    // Trudne
    q("Ile kości ma szkielet dorosłego człowieka?", "206", ["186", "216", "256"]),
    q("Kto odkrył penicylinę?", "Alexander Fleming", [
      "Ludwik Pasteur",
      "Robert Koch",
      "Edward Jenner",
    ]),
    q("Jaki pierwiastek oznacza się symbolem Fe?", "Żelazo", ["Fluor", "Fosfor", "Ferm"]),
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
    q("W którym roku odbyła się bitwa pod Grunwaldem?", "1410", ["1385", "1466", "1525"]),
  ],
  blurPictures: [
    p("🗼", "Wieża Eiffla"),
    p("🗽", "Statua Wolności"),
    p("🌍", "Ziemia"),
    p("🐘", "Słoń"),
    p("🦒", "Żyrafa"),
    p("🍕", "Pizza"),
    p("🎻", "Skrzypce"),
    p("⚓", "Kotwica"),
    p("🌈", "Tęcza"),
    p("🐧", "Pingwin"),
  ],
  mosaicPictures: [
    p("🗿", "Posąg moai (Wyspa Wielkanocna)"),
    p("🌋", "Wulkan"),
    p("🧭", "Kompas"),
    p("⏰", "Budzik"),
    p("🦩", "Flaming"),
    p("🐪", "Wielbłąd"),
    p("🍁", "Liść klonu"),
    p("🥨", "Precel"),
    p("🚲", "Rower"),
    p("🎄", "Choinka"),
  ],
};
