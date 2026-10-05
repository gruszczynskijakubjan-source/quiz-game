import { p, q, type LibraryQuizDefinition } from "../define-library-quiz.js";

/** Books, films and series. Ordered easy → medium → hard: 1–7 easy, 8–14 medium, 15–20 hard. */
export const fantasyQuiz: LibraryQuizDefinition = {
  id: "library-fantasy",
  title: "Fantasy",
  questions: [
    // Łatwe
    q("Jak nazywa się smok z „Hobbita”?", "Smaug", ["Glaurung", "Ancalagon", "Drogon"]),
    q("Jak nazywa się bard, najlepszy przyjaciel Geralta?", "Jaskier", [
      "Zoltan",
      "Regis",
      "Milva",
    ]),
    q("Jak nazywa się lew, władca Narnii?", "Aslan", ["Mufasa", "Simba", "Reepicheep"]),
    q("Kto jest autorem cyklu „Świat Dysku”?", "Terry Pratchett", [
      "Neil Gaiman",
      "Douglas Adams",
      "Brandon Sanderson",
    ]),
    q("Na podstawie jakiego cyklu książek powstał serial „Gra o tron”?", "Pieśń Lodu i Ognia", [
      "Koło Czasu",
      "Archiwum Burzowego Światła",
      "Malazańska Księga Poległych",
    ]),
    q("Którego boga synem jest Percy Jackson?", "Posejdona", ["Zeusa", "Hadesa", "Apollina"]),
    q("Jak ma na imię smoczyca Eragona?", "Saphira", ["Glaedr", "Thorn", "Firnen"]),
    // Średnie
    q("Jak miał na imię Gollum, zanim został Gollumem?", "Sméagol", ["Déagol", "Beorn", "Bard"]),
    q("Jak Bilbo nazwał swój elficki sztylet, który później dostał Frodo?", "Żądło", [
      "Orkrist",
      "Glamdring",
      "Narsil",
    ]),
    q("Na grzbiecie jakiego stworzenia stoją cztery słonie dźwigające Świat Dysku?", "Żółwia", [
      "Wieloryba",
      "Smoka",
      "Węża",
    ]),
    q("Jak nazywa się największe miasto Świata Dysku?", "Ankh-Morpork", [
      "Lankhmar",
      "Quirm",
      "Pseudopolis",
    ]),
    q("Kto napisał „Amerykańskich bogów” i „Gwiezdny pył”?", "Neil Gaiman", [
      "Stephen King",
      "China Miéville",
      "Terry Pratchett",
    ]),
    q("Kto napisał cykl „Ziemiomorze”?", "Ursula K. Le Guin", [
      "Marion Zimmer Bradley",
      "Anne McCaffrey",
      "Robin Hobb",
    ]),
    q("Z jakiej krainy pochodzi Conan Barbarzyńca?", "Z Cymmerii", [
      "Z Aquilonii",
      "Ze Stygii",
      "Z Hyrkanii",
    ]),
    q("Jak nazywa się dajmon Lyry w „Mrocznych materiach”?", "Pantalaimon", [
      "Stelmaria",
      "Hester",
      "Kirjava",
    ]),
    // Trudne
    q(
      "Jak nazywa się cykl Patricka Rothfussa, którego pierwszy tom to „Imię wiatru”?",
      "Kroniki Królobójcy",
      ["Archiwum Burzowego Światła", "Koło Czasu", "Malazańska Księga Poległych"],
    ),
    q("Skąd bierze się moc allomantów w „Z mgły zrodzonym”?", "Ze spalania połkniętych metali", [
      "Z run wyrytych na skórze",
      "Z krwi smoków",
      "Z pieśni",
    ]),
    q("Kto dokończył „Koło Czasu” po śmierci Roberta Jordana?", "Brandon Sanderson", [
      "Steven Erikson",
      "Joe Abercrombie",
      "Patrick Rothfuss",
    ]),
    q("Jak brzmi prawdziwe imię maga Krogulca z „Ziemiomorza”?", "Ged", [
      "Ogion",
      "Vetch",
      "Arren",
    ]),
    q(
      "Jak nazywa się bimbrownik i egzorcysta-amator z opowiadań Andrzeja Pilipiuka?",
      "Jakub Wędrowycz",
      ["Semen Korczaszko", "Pan Samochodzik", "Szymon Szczupak"],
    ),
    q("Jak nazywa się bohater „Pana Lodowego Ogrodu” Jarosława Grzędowicza?", "Vuko Drakkainen", [
      "Jakub Wędrowycz",
      "Mordimer Madderdin",
      "Hieronim Kluczewski",
    ]),
    q(
      "Losy którego oddziału śledzimy w „Ogrodach Księżyca”, pierwszym tomie Malazańskiej Księgi Poległych?",
      "Podpalaczy Mostów",
      ["Czarnej Kompanii", "Szarych Mieczy", "Karmazynowej Gwardii"],
    ),
  ],
  blurPictures: [
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9d/Sculpture_of_a_dragon_in_Yongdusan_Park.jpg/960px-Sculpture_of_a_dragon_in_Yongdusan_Park.jpg",
      "Smok",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/36/Roman_ring-IMG_4686.jpg/960px-Roman_ring-IMG_4686.jpg",
      "Pierścień",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/89/Hobbit_holes_reflected_in_water.jpg/960px-Hobbit_holes_reflected_in_water.jpg",
      "Domek hobbita (Hobbiton)",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4e/Gm%C3%BCnd-Einhorn-3.jpg/960px-Gm%C3%BCnd-Einhorn-3.jpg",
      "Jednorożec",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/92/2016-02-20_Crystal_Ball_%28Wuppertal_hilft_2016%29_026.jpg/960px-2016-02-20_Crystal_Ball_%28Wuppertal_hilft_2016%29_026.jpg",
      "Kryształowa kula",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a3/Neuschwanstein_Castle_2024.jpg/960px-Neuschwanstein_Castle_2024.jpg",
      "Zamek",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/53/Scandinavian_grey_wolf_Canis_lupus.jpg/960px-Scandinavian_grey_wolf_Canis_lupus.jpg",
      "Wilk (szkoła wiedźminów)",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5a/Die_britischen_Royal_Crown_Jewels.png/960px-Die_britischen_Royal_Crown_Jewels.png",
      "Korona",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/07/Troles%2C_%C3%85lesund%2C_Noruega%2C_2019-09-01%2C_DD_89.jpg/960px-Troles%2C_%C3%85lesund%2C_Noruega%2C_2019-09-01%2C_DD_89.jpg",
      "Troll",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4f/Fly_Agaric_mushroom_2.jpg/960px-Fly_Agaric_mushroom_2.jpg",
      "Muchomor (las z baśni)",
    ),
  ],
  mosaicPictures: [
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/71/Sword_and_Scabbard_MET_sf1999-94b-ds1.jpg/960px-Sword_and_Scabbard_MET_sf1999-94b-ds1.jpg",
      "Miecz",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/60/Giuliano-Faletti-Guillaume-Quetel-Butts-Shiloh-Terni2022-3D-longbow.jpg/960px-Giuliano-Faletti-Guillaume-Quetel-Butts-Shiloh-Terni2022-3D-longbow.jpg",
      "Łuk (Legolas)",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6a/The_Mermaid_statue.jpg/960px-The_Mermaid_statue.jpg",
      "Syrena",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/04/001_Volcano_eruption_of_Litli-Hr%C3%BAtur_in_Iceland_in_2023_Photo_by_Giles_Laurent.jpg/960px-001_Volcano_eruption_of_Litli-Hr%C3%BAtur_in_Iceland_in_2023_Photo_by_Giles_Laurent.jpg",
      "Wulkan (Góra Przeznaczenia)",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8d/Dresden%2C_R%C3%BCstkammer_%28Dezember_2023%29.jpg/960px-Dresden%2C_R%C3%BCstkammer_%28Dezember_2023%29.jpg",
      "Rycerz w zbroi",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4a/Bat_%28Flying_Fox_%3F%29_%282209076299%29.jpg/960px-Bat_%28Flying_Fox_%3F%29_%282209076299%29.jpg",
      "Nietoperz (wampir)",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/65/Fanal_%28Madeira%2C_Portugal%29%2C_Lorbeerwald_--_2025_--_1532.jpg/960px-Fanal_%28Madeira%2C_Portugal%29%2C_Lorbeerwald_--_2025_--_1532.jpg",
      "Las (Fangorn)",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/55/Brass_Nilavilakku_Kerala_Oil_Lamp.jpg/960px-Brass_Nilavilakku_Kerala_Oil_Lamp.jpg",
      "Lampa (dżin)",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/15/Campfire_flames_at_night.jpg/960px-Campfire_flames_at_night.jpg",
      "Ogień",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8a/Megillat_Ester_scroll_-_Jewish_Museum_and_Tolerance_Center.jpg/960px-Megillat_Ester_scroll_-_Jewish_Museum_and_Tolerance_Center.jpg",
      "Zwój",
    ),
  ],
};
