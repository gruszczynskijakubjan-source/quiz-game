import { p, q, type LibraryQuizDefinition } from "../define-library-quiz.js";

/** Ordered easy → medium → hard: questions 1–7 easy, 8–14 medium, 15–20 hard. */
export const harryPotterQuiz: LibraryQuizDefinition = {
  id: "library-harry-potter",
  title: "Harry Potter",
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
