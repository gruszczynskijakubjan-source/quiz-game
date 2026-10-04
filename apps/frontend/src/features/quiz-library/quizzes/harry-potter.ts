import { p, q, type LibraryQuizDefinition } from "../define-library-quiz.js";

/** Ordered easy → medium → hard: questions 1–7 easy, 8–14 medium, 15–20 hard. */
export const harryPotterQuiz: LibraryQuizDefinition = {
  id: "library-harry-potter",
  title: "Harry Potter",
  pictureBackdrop: ["#1d1240", "#5a3a12"],
  questions: [
    // Łatwe
    q("Jak nazywa się szkoła magii, do której uczęszcza Harry?", "Hogwart", [
      "Durmstrang",
      "Beauxbatons",
      "Ilvermorny",
    ]),
    q("Jaki kształt ma blizna na czole Harry'ego?", "Błyskawica", [
      "Gwiazda",
      "Półksiężyc",
      "Krzyż",
    ]),
    q("Jak nazywa się śnieżna sowa Harry'ego?", "Hedwiga", ["Errol", "Świstoświnka", "Hermes"]),
    q("Do którego domu Tiara Przydziału przydziela Harry'ego?", "Gryffindor", [
      "Slytherin",
      "Ravenclaw",
      "Hufflepuff",
    ]),
    q("Z którego peronu odjeżdża Ekspres do Hogwartu?", "9 i ¾", ["7 i ½", "10 i ¼", "13"]),
    q("Jak nazywa się gra, w którą czarodzieje grają na miotłach?", "Quidditch", [
      "Gargulki",
      "Eksplodujący dureń",
      "Szachy czarodziejów",
    ]),
    q(
      "Kto jest najlepszym przyjacielem Harry'ego, najmłodszym synem w rodzinie rudowłosych?",
      "Ron Weasley",
      ["Neville Longbottom", "Seamus Finnigan", "Dean Thomas"],
    ),
    // Średnie
    q("Jak brzmi zaklęcie, którym unosi się przedmioty w powietrze?", "Wingardium Leviosa", [
      "Expelliarmus",
      "Accio",
      "Lumos",
    ]),
    q("Jak nazywa się skrzat domowy, którego Harry uwolnił, dając mu skarpetkę?", "Zgredek", [
      "Stworek",
      "Mrużka",
      "Pufek",
    ]),
    q("Jak nazywa się pies Hagrida?", "Kieł", ["Puszek", "Hardodziob", "Norbert"]),
    q("Jaką postać przybiera patronus Harry'ego?", "Jelenia", ["Łani", "Wydry", "Psa"]),
    q("Jak nazywa się bank czarodziejów prowadzony przez gobliny?", "Bank Gringotta", [
      "Bank Ollivandera",
      "Skarbiec Borgina",
      "Bank Fortescue'a",
    ]),
    q("Jakie zwierzę jest symbolem Hufflepuffu?", "Borsuk", ["Orzeł", "Wąż", "Lis"]),
    q("Jak nazywa się dom rodziny Weasleyów?", "Nora", [
      "Muszelka",
      "Dolina Godryka",
      "Grimmauld Place 12",
    ]),
    // Trudne
    q("Kim okazuje się Książę Półkrwi?", "Severus Snape", [
      "Tom Riddle",
      "Syriusz Black",
      "Remus Lupin",
    ]),
    q("Jak brzmi pełne prawdziwe imię i nazwisko Voldemorta?", "Tom Marvolo Riddle", [
      "Tom Gaunt Riddle",
      "Marvolo Gaunt",
      "Thomas Salazar Riddle",
    ]),
    q("Ile horkruksów Voldemort stworzył celowo?", "Sześć", ["Siedem", "Pięć", "Osiem"]),
    q("Co jest rdzeniem różdżki Harry'ego?", "Pióro feniksa", [
      "Włos jednorożca",
      "Włókno ze smoczego serca",
      "Włos wili",
    ]),
    q("Jak nazywa się eliksir, który przynosi szczęście?", "Felix Felicis", [
      "Amortencja",
      "Veritaserum",
      "Eliksir Wielosokowy",
    ]),
    q("W czym Dumbledore ukrył Kamień Wskrzeszenia, który zapisał Harry'emu?", "W złotym zniczu", [
      "W myślodsiewni",
      "W medalionie",
      "W starym dzienniku",
    ]),
  ],
  blurPictures: [
    p("🦉", "Sowa (Hedwiga)"),
    p("⚡", "Błyskawica (blizna Harry'ego)"),
    p("🧹", "Miotła"),
    p("🪄", "Różdżka"),
    p("🐍", "Wąż (Slytherin)"),
    p("🦁", "Lew (Gryffindor)"),
    p("🚂", "Pociąg (Ekspres do Hogwartu)"),
    p("👓", "Okulary"),
    p("🕷️", "Pająk (Aragog)"),
    p("🐉", "Smok"),
  ],
  mosaicPictures: [
    p("🏰", "Zamek (Hogwart)"),
    p("🦡", "Borsuk (Hufflepuff)"),
    p("🦅", "Orzeł (Ravenclaw)"),
    p("🐀", "Szczur (Parszywek)"),
    p("🦌", "Jeleń (patronus Harry'ego)"),
    p("🐈", "Kot (McGonagall)"),
    p("🌕", "Pełnia księżyca (Lupin)"),
    p("🧪", "Eliksir"),
    p("🗝️", "Klucz (latające klucze)"),
    p("🧣", "Szalik"),
  ],
};
