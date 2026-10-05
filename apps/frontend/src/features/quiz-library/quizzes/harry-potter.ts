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
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/af/B%C3%BAho_nival_%28Bubo_scandiacus%29%2C_Arcos_de_la_Frontera%2C_C%C3%A1diz%2C_Espa%C3%B1a%2C_2015-12-08%2C_DD_03.JPG/960px-B%C3%BAho_nival_%28Bubo_scandiacus%29%2C_Arcos_de_la_Frontera%2C_C%C3%A1diz%2C_Espa%C3%B1a%2C_2015-12-08%2C_DD_03.JPG",
      "Sowa (Hedwiga)",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f2/Thunderstorm_And_Bolt_Lightning_%28224254879%29.jpeg/960px-Thunderstorm_And_Bolt_Lightning_%28224254879%29.jpeg",
      "Błyskawica (blizna Harry'ego)",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a4/Witch_Broom_Oulu_2006_11_06.JPG/960px-Witch_Broom_Oulu_2006_11_06.JPG",
      "Miotła",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5b/Harry_Potter_Book_and_Wand.jpg/960px-Harry_Potter_Book_and_Wand.jpg",
      "Różdżka",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b5/Opheodrys_aestivus_on_rocks.JPG/960px-Opheodrys_aestivus_on_rocks.JPG",
      "Wąż (Slytherin)",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b6/Lion_%28Panthera_leo%29_old_male_Chobe.jpg/960px-Lion_%28Panthera_leo%29_old_male_Chobe.jpg",
      "Lew (Gryffindor)",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/11/Jacobite_on_Glenfinnan_Viaduct_2_20211024.jpg/960px-Jacobite_on_Glenfinnan_Viaduct_2_20211024.jpg",
      "Pociąg (Ekspres do Hogwartu)",
    ),
    p("https://upload.wikimedia.org/wikipedia/commons/9/94/Round_glasses.jpg", "Okulary"),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cc/Plexippus_petersi_%28jumping_spider%29_on_a_human_finger_at_golden_hour.jpg/960px-Plexippus_petersi_%28jumping_spider%29_on_a_human_finger_at_golden_hour.jpg",
      "Pająk (Aragog)",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e8/Komodo_dragon_%28Varanus_komodoensis%29.jpg/960px-Komodo_dragon_%28Varanus_komodoensis%29.jpg",
      "Smok (waran z Komodo)",
    ),
  ],
  mosaicPictures: [
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e1/Alnwick_Castle_2011.JPG/960px-Alnwick_Castle_2011.JPG",
      "Zamek (Hogwart)",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bd/European_badger_%28Meles_meles_taxus%29_Drenthe_2.jpg/960px-European_badger_%28Meles_meles_taxus%29_Drenthe_2.jpg",
      "Borsuk (Hufflepuff)",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/88/Aquila_chrysaetos_%28Linnaeus_1758%29.jpg/960px-Aquila_chrysaetos_%28Linnaeus_1758%29.jpg",
      "Orzeł (Ravenclaw)",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/68/Brown_Rat_%28Rattus_norvegicus%29_also_called_Norway_Rat_or_Common_Rat_-with_food_container_-_Mathias_Baldwin_Park%2C_Philadelphia%2C_Pennsylvania%2C_USA.jpg/960px-Brown_Rat_%28Rattus_norvegicus%29_also_called_Norway_Rat_or_Common_Rat_-with_food_container_-_Mathias_Baldwin_Park%2C_Philadelphia%2C_Pennsylvania%2C_USA.jpg",
      "Szczur (Parszywek)",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1a/Red_deer_%28Cervus_elaphus%29_young_stag.jpg/960px-Red_deer_%28Cervus_elaphus%29_young_stag.jpg",
      "Jeleń (patronus Harry'ego)",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/72/Cat_playing_with_a_lizard.jpg/960px-Cat_playing_with_a_lizard.jpg",
      "Kot (McGonagall)",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e3/042_Full_Moon_rising_behind_Chasseral_during_sunset_Photo_by_Giles_Laurent.jpg/960px-042_Full_Moon_rising_behind_Chasseral_during_sunset_Photo_by_Giles_Laurent.jpg",
      "Pełnia księżyca (Lupin)",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6f/Handheld_Bottle_Labeled_Love_Potion.jpg/960px-Handheld_Bottle_Labeled_Love_Potion.jpg",
      "Eliksir",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bf/Four_Skeleton_Keys_on_a_blue_background_%2851865175725%29.jpg/960px-Four_Skeleton_Keys_on_a_blue_background_%2851865175725%29.jpg",
      "Klucz (latające klucze)",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/35/Knit_cap_and_loop_scarf_set.jpg/960px-Knit_cap_and_loop_scarf_set.jpg",
      "Szalik",
    ),
  ],
};
