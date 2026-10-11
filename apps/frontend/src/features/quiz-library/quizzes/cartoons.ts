import { p, q, type LibraryQuizDefinition } from "../define-library-quiz.js";

/**
 * Cartoons of a 90s/2000s childhood in Poland: Cartoon Network, Jetix,
 * Disney XD and the evening "Wieczorynka" classics, with names as the
 * Polish dubs had them. Ordered easy → medium → hard. The picture rounds
 * are stills and character art from the shows (public/pictures/cartoons,
 * for this private game only); the ones with no Full HD source were
 * enlarged with Real-ESRGAN's anime model.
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
    q("Który z trzech Edów nosi czapkę naciągniętą na oczy i jest najmądrzejszy?", "Edd", [
      "Ed",
      "Eddy",
      "Kevin",
    ]),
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
    q(
      "Dlaczego Ponury Żniwiarz musi przyjaźnić się z Billym i Mandy?",
      "Przegrał z nimi zakład w limbo",
      ["Pomylił adresy i nie może wrócić", "Uratowali mu życie", "Mandy zamknęła go w chomiku"],
    ),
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
    q("Jak nazywa się najbogatszy kaczor świata z „Kaczych opowieści”?", "Sknerus McKwacz", [
      "Granit Forsant",
      "Kaczor Donald",
      "Diodak",
    ]),
    q("Jak nazywa się tchórzliwy, różowy pies z farmy na pustkowiu?", "Chojrak", [
      "Pikuś",
      "Kajtek",
      "Strachuś",
    ]),
    q("Jak ma na imię golec, pupil Rona Stoppable'a z „Kim Kolwiek”?", "Rufus", [
      "Ziemniak",
      "Chrupek",
      "Bobo",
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
    q("Skąd wzięła się nazwa drużyny W.I.T.C.H.?", "Z pierwszych liter imion czarodziejek", [
      "Z nazwy ich szkoły",
      "Ze słów zaklęcia otwierającego portal",
      "Od imienia ich mentorki",
    ]),
    q("Ile karaluchów uprzykrza życie kotu Oggy'emu?", "Trzy", ["Dwa", "Cztery", "Pięć"]),
    q("Który z braci jest starszy i wyższy – Bolek czy Lolek?", "Lolek", [
      "Bolek",
      "Są bliźniakami",
      "Są tego samego wzrostu",
    ]),
  ],
  blurPictures: [
    p("/pictures/cartoons/ed-ed-eddy.webp", "Ed, Edd i Eddy"),
    p("/pictures/cartoons/dexter.webp", "Laboratorium Dextera"),
    p("/pictures/cartoons/bugs.webp", "Zwariowane melodie (Królik Bugs)"),
    p("/pictures/cartoons/chojrak.webp", "Chojrak – tchórzliwy pies"),
    p("/pictures/cartoons/flintstonowie.webp", "Flintstonowie"),
    p("/pictures/cartoons/johnny-bravo.webp", "Johnny Bravo"),
    p("/pictures/cartoons/samuraj-jack.webp", "Samuraj Jack"),
    p("/pictures/cartoons/scooby.webp", "Scooby-Doo"),
    p("/pictures/cartoons/pora-na-przygode.webp", "Pora na przygodę!"),
    p("/pictures/cartoons/billy-mandy.webp", "Mroczne przygody Billy'ego i Mandy (Mandy)"),
    p("/pictures/cartoons/klan-na-drzewie.webp", "Kryptonim: Klan na drzewie"),
    p("/pictures/cartoons/mlodzi-tytani.webp", "Młodzi Tytani"),
    p("/pictures/cartoons/odlotowe-agentki.webp", "Odlotowe agentki"),
    p("/pictures/cartoons/galactik-football.webp", "Galactik Football"),
    p("/pictures/cartoons/digimon.webp", "Digimon (Agumon)"),
    p("/pictures/cartoons/pokemon.webp", "Pokémon (Pikachu)"),
    p("/pictures/cartoons/fineasz-ferb.webp", "Fineasz i Ferb"),
    p("/pictures/cartoons/wodogrzmoty.webp", "Wodogrzmoty Małe"),
    p("/pictures/cartoons/kim-kolwiek.webp", "Kim Kolwiek"),
    p("/pictures/cartoons/kacze-opowiesci.webp", "Kacze opowieści (Sknerus McKwacz)"),
    p("/pictures/cartoons/spongebob.webp", "SpongeBob Kanciastoporty"),
    p("/pictures/cartoons/wrozkowie.webp", "Wróżkowie chrzestni"),
    p("/pictures/cartoons/zolwie-ninja.webp", "Wojownicze Żółwie Ninja"),
    p("/pictures/cartoons/smerfy.webp", "Smerfy (Papa Smerf)"),
  ],
  mosaicPictures: [
    p("/pictures/cartoons/bob-budowniczy.webp", "Bob Budowniczy"),
    p("/pictures/cartoons/tomek.webp", "Tomek i przyjaciele"),
    p("/pictures/cartoons/atomowki.webp", "Atomówki"),
    p("/pictures/cartoons/avatar.webp", "Awatar: Legenda Aanga"),
    p("/pictures/cartoons/ben10.webp", "Ben 10"),
    p("/pictures/cartoons/he-man.webp", "He-Man i władcy wszechświata"),
    p("/pictures/cartoons/jake-long.webp", "Amerykański smok Jake Long"),
    p("/pictures/cartoons/jetsonowie.webp", "Jetsonowie"),
    p("/pictures/cartoons/kapitan-planeta.webp", "Kapitan Planeta"),
    p("/pictures/cartoons/krowa-kurczak.webp", "Krowa i Kurczak"),
    p("/pictures/cartoons/tabaluga.webp", "Tabaluga"),
    p("/pictures/cartoons/tom-jerry.webp", "Tom i Jerry"),
    p("/pictures/cartoons/foster.webp", "Dom dla zmyślonych przyjaciół pani Foster"),
    p("/pictures/cartoons/totalna-porazka.webp", "Totalna Porażka (Owen)"),
    p("/pictures/cartoons/witch.webp", "W.I.T.C.H. (Will)"),
    p("/pictures/cartoons/brygada-rr.webp", "Chip i Dale: Brygada RR (Bystra)"),
    p("/pictures/cartoons/gumisie.webp", "Gumisie"),
    p("/pictures/cartoons/korra.webp", "Legenda Korry"),
    p("/pictures/cartoons/muminki.webp", "Muminki (Muminek)"),
    p("/pictures/cartoons/teletubisie.webp", "Teletubisie (Po)"),
    p("/pictures/cartoons/bolek-lolek.webp", "Bolek i Lolek"),
    p("/pictures/cartoons/krecik.webp", "Krecik"),
    p("/pictures/cartoons/pat-mat.webp", "Sąsiedzi (Pat i Mat)"),
  ],
};
