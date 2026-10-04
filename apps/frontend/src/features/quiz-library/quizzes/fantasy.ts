import { p, q, type LibraryQuizDefinition } from "../define-library-quiz.js";

/** Books, films and series. Ordered easy → medium → hard: 1–7 easy, 8–14 medium, 15–20 hard. */
export const fantasyQuiz: LibraryQuizDefinition = {
  id: "library-fantasy",
  title: "Fantasy",
  pictureBackdrop: ["#efe4c8", "#8a6f3e"],
  questions: [
    // Łatwe
    q("Kto napisał „Władcę Pierścieni”?", "J.R.R. Tolkien", [
      "C.S. Lewis",
      "George R.R. Martin",
      "Terry Pratchett",
    ]),
    q("Jak nazywa się hobbit, który niesie Jedyny Pierścień do Mordoru?", "Frodo Baggins", [
      "Bilbo Baggins",
      "Samwise Gamgee",
      "Peregrin Took",
    ]),
    q("Kto jest autorem sagi o wiedźminie?", "Andrzej Sapkowski", [
      "Jacek Dukaj",
      "Stanisław Lem",
      "Jarosław Grzędowicz",
    ]),
    q("Przez co dzieci trafiają do Narnii w „Lwie, czarownicy i starej szafie”?", "Przez szafę", [
      "Przez lustro",
      "Przez studnię",
      "Przez obraz",
    ]),
    q(
      "Jak nazywa się czarodziej, który we „Władcy Pierścieni” zmienia się z Szarego w Białego?",
      "Gandalf",
      ["Saruman", "Radagast", "Elrond"],
    ),
    q("Jak nazywa się smok z „Hobbita”?", "Smaug", ["Glaurung", "Ancalagon", "Drogon"]),
    q("Który serial HBO powstał na podstawie „Pieśni Lodu i Ognia”?", "Gra o tron", [
      "Wiedźmin",
      "Koło Czasu",
      "Pierścienie Władzy",
    ]),
    // Średnie
    q("Jak nazywa się bard, najlepszy przyjaciel Geralta?", "Jaskier", [
      "Zoltan",
      "Regis",
      "Milva",
    ]),
    q("Jak nazywa się lew, władca Narnii?", "Aslan", ["Mufasa", "Simba", "Reepicheep"]),
    q("Kto wyreżyserował filmową trylogię „Władca Pierścieni”?", "Peter Jackson", [
      "Guillermo del Toro",
      "Ridley Scott",
      "James Cameron",
    ]),
    q("Jak ma na imię przybrana córka Geralta, Dziecko Niespodzianka?", "Ciri", [
      "Yennefer",
      "Triss",
      "Fringilla",
    ]),
    q("Jak nazywa się kraina hobbitów we „Władcy Pierścieni”?", "Shire", [
      "Rohan",
      "Gondor",
      "Rivendell",
    ]),
    q("Ile pierścieni władzy wykuto dla władców krasnoludów?", "Siedem", [
      "Dziewięć",
      "Trzy",
      "Jeden",
    ]),
    q("Kto jest autorem cyklu „Świat Dysku”?", "Terry Pratchett", [
      "Neil Gaiman",
      "Douglas Adams",
      "Brandon Sanderson",
    ]),
    // Trudne
    q("Jak nazywa się na nowo wykuty miecz Aragorna?", "Andúril", [
      "Żądło",
      "Glamdring",
      "Orkrist",
    ]),
    q("Jak miał na imię Gollum, zanim został Gollumem?", "Sméagol", ["Déagol", "Beorn", "Bard"]),
    q("Jaką inną nazwą określa się Rivendell?", "Imladris", ["Lothlórien", "Mithlond", "Gondolin"]),
    q("Kto napisał cykl „Ziemiomorze”?", "Ursula K. Le Guin", [
      "Marion Zimmer Bradley",
      "Anne McCaffrey",
      "Robin Hobb",
    ]),
    q("Jak nazywa się cykl Patricka Rothfussa o Kvothe?", "Kroniki Królobójcy", [
      "Archiwum Burzowego Światła",
      "Koło Czasu",
      "Malazańska Księga Poległych",
    ]),
    q("W którym roku ukazał się „Hobbit” Tolkiena?", "1937", ["1954", "1925", "1949"]),
  ],
  blurPictures: [
    p("🐉", "Smok"),
    p("💍", "Pierścień"),
    p("🧝", "Elf"),
    p("🦄", "Jednorożec"),
    p("🧙", "Czarodziej"),
    p("🏰", "Zamek"),
    p("🐺", "Wilk (szkoła wiedźminów)"),
    p("👑", "Korona"),
    p("🧌", "Troll"),
    p("🧚", "Wróżka"),
  ],
  mosaicPictures: [
    p("🗡️", "Miecz"),
    p("🏹", "Łuk (Legolas)"),
    p("🧜", "Syrena"),
    p("🌋", "Wulkan (Góra Przeznaczenia)"),
    p("🛡️", "Tarcza"),
    p("🧛", "Wampir"),
    p("🌲", "Las (Fangorn)"),
    p("🧞", "Dżin"),
    p("🔥", "Ogień"),
    p("📜", "Zwój"),
  ],
};
