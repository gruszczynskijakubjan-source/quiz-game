import { p, q, type LibraryQuizDefinition } from "../define-library-quiz.js";

/** Ordered easy → medium → hard: questions 1–7 easy, 8–14 medium, 15–20 hard. */
export const harryPotterQuiz: LibraryQuizDefinition = {
  id: "library-harry-potter",
  title: "Harry Potter",
  questions: [
    // Łatwe
    q("Jakie drugie imię nosi Harry?", "James", ["Syriusz", "Artur", "Albus"]),
    q("Ile obręczy bramkowych ma każda drużyna w quidditchu?", "3", ["2", "4", "5"]),
    q("Jak nazywa się skrzat domowy rodu Blacków?", "Stworek", ["Zgredek", "Mrużka", "Chochlik"]),
    q("Pod jakim numerem na Privet Drive mieszkają Dursleyowie?", "4", ["7", "9", "12"]),
    q("Jaką postać przybiera patronus Hermiony?", "Wydra", ["Kot", "Łania", "Zając"]),
    q("Kto jest autorem podręcznika „Fantastyczne zwierzęta i jak je znaleźć”?", "Newt Skamander", [
      "Gilderoy Lockhart",
      "Bathilda Bagshot",
      "Miranda Goshawk",
    ]),
    q("Którego przedmiotu uczy duch, profesor Binns?", "Historii magii", [
      "Zielarstwa",
      "Astronomii",
      "Mugoloznawstwa",
    ]),
    // Średnie
    q("Jak nazywa się pies Hagrida?", "Kieł", ["Puszek", "Hardodziob", "Norbert"]),
    q("Jakie zwierzę jest symbolem Hufflepuffu?", "Borsuk", ["Orzeł", "Wąż", "Lis"]),
    q("Jak nazywa się dom rodziny Weasleyów?", "Nora", [
      "Muszelka",
      "Dolina Godryka",
      "Grimmauld Place 12",
    ]),
    q("Jak nazywa się sklep z żartami bliźniaków Weasleyów?", "Magiczne Dowcipy Weasleyów", [
      "Zonko",
      "Miodowe Królestwo",
      "Esy i Floresy",
    ]),
    q("Kto zabił Nagini?", "Neville Longbottom", [
      "Ron Weasley",
      "Harry Potter",
      "Hermiona Granger",
    ]),
    q(
      "Kim dla Albusa Dumbledore'a jest Aberforth, właściciel gospody Pod Świńskim Łbem?",
      "Młodszym bratem",
      ["Starszym bratem", "Kuzynem", "Ojcem"],
    ),
    q("Kto został ojcem chrzestnym Teddy'ego Lupina?", "Harry Potter", [
      "Ron Weasley",
      "Kingsley Shacklebolt",
      "Bill Weasley",
    ]),
    // Trudne
    q("Kim okazuje się Książę Półkrwi?", "Severus Snape", [
      "Tom Riddle",
      "Syriusz Black",
      "Remus Lupin",
    ]),
    q("Kogo poślubił Neville Longbottom?", "Hannę Abbott", [
      "Lunę Lovegood",
      "Ginny Weasley",
      "Parvati Patil",
    ]),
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
    q("Jak nazywa się amerykańska szkoła magii?", "Ilvermorny", [
      "Durmstrang",
      "Beauxbatons",
      "Mahoutokoro",
    ]),
  ],
  blurPictures: [
    p("/pictures/harry-potter/bazyliszek.webp", "Bazyliszek"),
    p("/pictures/harry-potter/hedwiga.webp", "Hedwiga"),
    p("/pictures/harry-potter/hogwart.webp", "Hogwart"),
    p("/pictures/harry-potter/hardodziob.webp", "Hardodziob"),
    p("/pictures/harry-potter/zgredek.webp", "Zgredek"),
    p("/pictures/harry-potter/aragog.webp", "Aragog"),
    p("/pictures/harry-potter/puszek.webp", "Puszek"),
    p("/pictures/harry-potter/hagrid.webp", "Hagrid"),
    p("/pictures/harry-potter/fawkes.webp", "Fawkes"),
    p("/pictures/harry-potter/dementor.webp", "Dementor"),
    p("/pictures/harry-potter/tiara.webp", "Tiara Przydziału"),
    p("/pictures/harry-potter/ford-anglia.webp", "Latający Ford Anglia"),
    p("/pictures/harry-potter/stworek.webp", "Stworek"),
    p("/pictures/harry-potter/nagini.webp", "Nagini"),
    p("/pictures/harry-potter/gryfek.webp", "Gryfek"),
    p("/pictures/harry-potter/marta.webp", "Jęcząca Marta"),
    p("/pictures/harry-potter/voldemort.webp", "Lord Voldemort"),
  ],
  mosaicPictures: [
    p("/pictures/harry-potter/umbridge.webp", "Dolores Umbridge"),
    p("/pictures/harry-potter/snape.webp", "Severus Snape"),
    p("/pictures/harry-potter/luna.webp", "Luna Lovegood"),
    p("/pictures/harry-potter/dumbledore.webp", "Albus Dumbledore"),
    p("/pictures/harry-potter/draco.webp", "Draco Malfoy"),
    p("/pictures/harry-potter/bellatriks.webp", "Bellatriks Lestrange"),
    p("/pictures/harry-potter/syriusz.webp", "Syriusz Black"),
    p("/pictures/harry-potter/neville.webp", "Neville Longbottom"),
    p("/pictures/harry-potter/mcgonagall.webp", "Minerva McGonagall"),
    p("/pictures/harry-potter/lupin.webp", "Remus Lupin"),
    p("/pictures/harry-potter/moody.webp", "Szalonooki Moody"),
    p("/pictures/harry-potter/lockhart.webp", "Gilderoy Lockhart"),
    p("/pictures/harry-potter/lucjusz.webp", "Lucjusz Malfoy"),
    p("/pictures/harry-potter/cedrik.webp", "Cedrik Diggory"),
    p("/pictures/harry-potter/glizdogon.webp", "Glizdogon (Peter Pettigrew)"),
    p("/pictures/harry-potter/filch.webp", "Argus Filch"),
  ],
};
