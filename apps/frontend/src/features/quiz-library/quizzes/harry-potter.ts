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
    p("/pictures/harry-potter/bazyliszek.jpg", "Bazyliszek"),
    p("/pictures/harry-potter/hedwiga.jpg", "Hedwiga"),
    p("/pictures/harry-potter/hogwart-gra.jpg", "Hogwart (gra „Kamień Filozoficzny”)"),
    p("/pictures/harry-potter/hardodziob.jpg", "Hardodziob"),
    p("/pictures/harry-potter/zgredek.jpg", "Zgredek"),
    p("/pictures/harry-potter/aragog.jpg", "Aragog"),
    p("/pictures/harry-potter/puszek.jpg", "Puszek"),
    p("/pictures/harry-potter/hagrid.jpg", "Hagrid"),
    p("/pictures/harry-potter/fawkes.jpg", "Fawkes"),
    p("/pictures/harry-potter/dementor.jpg", "Dementor"),
    p("/pictures/harry-potter/tiara.jpg", "Tiara Przydziału"),
    p("/pictures/harry-potter/ford-anglia.jpg", "Latający Ford Anglia"),
    p("/pictures/harry-potter/stworek.jpg", "Stworek"),
    p("/pictures/harry-potter/nagini.jpg", "Nagini"),
    p("/pictures/harry-potter/gryfek.jpg", "Gryfek"),
    p("/pictures/harry-potter/marta.jpg", "Jęcząca Marta"),
    p("/pictures/harry-potter/voldemort.jpg", "Lord Voldemort"),
  ],
  mosaicPictures: [
    p("/pictures/harry-potter/umbridge.jpg", "Dolores Umbridge"),
    p("/pictures/harry-potter/snape.jpg", "Severus Snape"),
    p("/pictures/harry-potter/luna.jpg", "Luna Lovegood"),
    p("/pictures/harry-potter/dumbledore.jpg", "Albus Dumbledore"),
    p("/pictures/harry-potter/draco.jpg", "Draco Malfoy"),
    p("/pictures/harry-potter/bellatriks.jpg", "Bellatriks Lestrange"),
    p("/pictures/harry-potter/syriusz.jpg", "Syriusz Black"),
    p("/pictures/harry-potter/neville.jpg", "Neville Longbottom"),
    p("/pictures/harry-potter/mcgonagall.jpg", "Minerva McGonagall"),
    p("/pictures/harry-potter/lupin.jpg", "Remus Lupin"),
    p("/pictures/harry-potter/moody.jpg", "Szalonooki Moody"),
    p("/pictures/harry-potter/lockhart.jpg", "Gilderoy Lockhart"),
    p("/pictures/harry-potter/lucjusz.jpg", "Lucjusz Malfoy"),
    p("/pictures/harry-potter/cedrik.jpg", "Cedrik Diggory"),
    p("/pictures/harry-potter/glizdogon.jpg", "Glizdogon (Peter Pettigrew)"),
    p("/pictures/harry-potter/filch.jpg", "Argus Filch"),
  ],
};
