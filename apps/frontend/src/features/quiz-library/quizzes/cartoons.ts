import { q, type LibraryQuizDefinition } from "../define-library-quiz.js";

/**
 * Cartoons of a 90s/2000s childhood in Poland: Cartoon Network, Jetix,
 * Disney XD and the evening "Wieczorynka" classics, with names as the
 * Polish dubs had them. Ordered easy → medium → hard. Questions only —
 * cartoon stills aren't free to use, so there are no picture rounds.
 */
export const cartoonsQuiz: LibraryQuizDefinition = {
  id: "library-cartoons",
  title: "Bajki i kreskówki",
  questions: [
    // Łatwe
    q("Jak ma na imię dziobak – tajny agent z „Fineasza i Ferba”?", "Pepe", [
      "Fred",
      "Bob",
      "Mortimer",
    ]),
    q(
      "Jak nazywa się pies z polskiej dobranocki, którego przygody oglądamy od 1967 roku?",
      "Reksio",
      ["Pikuś", "Burek", "Azor"],
    ),
    q(
      "Jak ma na imię starsza siostra, która ciągle psuje wynalazki w „Laboratorium Dextera”?",
      "Dee Dee",
      ["Mandy", "Bajka", "Candace"],
    ),
    q("Kto stworzył Atomówki z cukru, przypraw i Związku X?", "Profesor Utonium", [
      "Doktor Dundersztyc",
      "Profesor Pająk",
      "Mojo Jojo",
    ]),
    q("Jak nazywa się zespół złoczyńców, który ciągle próbuje ukraść Pikachu?", "Zespół R", [
      "Zespół Magma",
      "Zespół Aqua",
      "Zespół Mroku",
    ]),
    q("Jak nazywa się kot Gargamela ze „Smerfów”?", "Klakier", ["Filemon", "Mruczek", "Garfield"]),
    q("Jak nazywa się zegarek, który zamienia Bena Tennysona w kosmitów?", "Omnitrix", [
      "Plazmatrix",
      "Galvatron",
      "Kosmotron",
    ]),

    // Średnie
    q("Jak mają na imię bliźniaki spędzające wakacje w „Wodogrzmotach Małych”?", "Dipper i Mabel", [
      "Fineasz i Ferb",
      "Bolek i Lolek",
      "Jacek i Placek",
    ]),
    q("Kogo stylem, fryzurą i sposobem mówienia naśladuje Johnny Bravo?", "Elvisa Presleya", [
      "Jamesa Deana",
      "Johnny'ego Casha",
      "Freddiego Mercury'ego",
    ]),
    q("Jak ma na imię wędrowiec z harmonijką, najlepszy przyjaciel Muminka?", "Włóczykij", [
      "Ryjek",
      "Paszczak",
      "Bobek",
    ]),
    q("Jak ma na imię leniwy truteń, najlepszy przyjaciel Pszczółki Mai?", "Gucio", [
      "Filip",
      "Aleksander",
      "Tekla",
    ]),
    q("Co daje Gumisiom moc wielkich skoków?", "Sok z gumijagód", [
      "Miód z koniczyny",
      "Eliksir z księżycowych jagód",
      "Wywar z magicznych grzybów",
    ]),
    q("Jak nazywa się tchórzliwy, różowy pies z farmy na pustkowiu?", "Chojrak", [
      "Pikuś",
      "Kajtek",
      "Strachuś",
    ]),
    q("Jakim ptakiem jest Mordechaj ze „Zwyczajnego serialu”?", "Sójką błękitną", [
      "Krukiem",
      "Papugą",
      "Wróblem",
    ]),

    // Trudne
    q("Jak nazywa się kraina, w której dzieje się „Pora na przygodę!”?", "Kraina Ooo", [
      "Kraina Czarów",
      "Elmore",
      "Kraina Gumowa",
    ]),
    q("Jak nazywa się demon, który wysłał Samuraja Jacka w przyszłość?", "Aku", [
      "Mojo Jojo",
      "Him",
      "Vilgax",
    ]),
    q("Jaki polski tytuł nosił serial „Codename: Kids Next Door”?", "Kryptonim: Klan na drzewie", [
      "Dzieciaki z sąsiedztwa",
      "Tajna drużyna",
      "Kod nieznany",
    ]),
    q("W jakim mieście mieszkają czarodziejki z serialu „W.I.T.C.H.” na Jetixie?", "Heatherfield", [
      "Danville",
      "Townsville",
      "Gravity Falls",
    ]),
    q("Ile karaluchów uprzykrza życie kotu Oggy'emu?", "Trzy", ["Dwa", "Cztery", "Pięć"]),
    q("Który z braci jest starszy i wyższy – Bolek czy Lolek?", "Lolek", [
      "Bolek",
      "Są bliźniakami",
      "Są tego samego wzrostu",
    ]),
  ],
  blurPictures: [],
  mosaicPictures: [],
};
