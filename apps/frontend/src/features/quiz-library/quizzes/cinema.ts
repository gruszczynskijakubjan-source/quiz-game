import { p, q, type LibraryQuizDefinition } from "../define-library-quiz.js";

/** Ordered easy → medium → hard: questions 1–7 easy, 8–14 medium, 15–20 hard. */
export const cinemaQuiz: LibraryQuizDefinition = {
  id: "library-cinema",
  title: "Kinematografia",
  questions: [
    // Łatwe
    q("Kto wyreżyserował „Psychozę” z 1960 roku?", "Alfred Hitchcock", [
      "Orson Welles",
      "Billy Wilder",
      "Fritz Lang",
    ]),
    q("Kto zagrał Vito Corleone w „Ojcu chrzestnym” (1972)?", "Marlon Brando", [
      "Al Pacino",
      "Robert De Niro",
      "James Caan",
    ]),
    q("Kto wyreżyserował „Pulp Fiction”?", "Quentin Tarantino", [
      "Martin Scorsese",
      "David Fincher",
      "Guy Ritchie",
    ]),
    q("Kto skomponował muzykę do „Gwiezdnych wojen”?", "John Williams", [
      "Hans Zimmer",
      "Ennio Morricone",
      "Howard Shore",
    ]),
    q("W którym filmie Rick żegna Ilsę na lotnisku w Maroku?", "Casablanca", [
      "Obywatel Kane",
      "Sokół maltański",
      "Wielki sen",
    ]),
    q("Jakiego koloru pigułkę połyka Neo, żeby poznać prawdę?", "Czerwoną", [
      "Niebieską",
      "Zieloną",
      "Białą",
    ]),
    q("Na jakiej planecie wychował się Luke Skywalker?", "Tatooine", [
      "Naboo",
      "Alderaan",
      "Dagobah",
    ]),
    // Średnie
    q("Który polski reżyser zdobył Oscara za reżyserię „Pianisty”?", "Roman Polański", [
      "Andrzej Wajda",
      "Krzysztof Kieślowski",
      "Agnieszka Holland",
    ]),
    q("Ile Oscarów zdobył „Titanic” Jamesa Camerona?", "11", ["9", "12", "7"]),
    q("Jaki przedmiot wiruje na stole w ostatnim ujęciu „Incepcji”?", "Bąk", [
      "Moneta",
      "Kostka do gry",
      "Pierścionek",
    ]),
    q("Jak brzmi pierwsza zasada „Podziemnego kręgu”?", "Nie mówi się o Podziemnym kręgu", [
      "Walczy się bez koszuli",
      "Walczy tylko dwóch naraz",
      "Walka trwa, ile musi",
    ]),
    q("Do czego Forrest Gump porównuje życie?", "Do pudełka czekoladek", [
      "Do jazdy pudełkiem po schodach",
      "Do biegu bez mety",
      "Do partii ping-ponga",
    ]),
    q("Kto zagrał Jokera w „Mrocznym rycerzu” (2008)?", "Heath Ledger", [
      "Jack Nicholson",
      "Joaquin Phoenix",
      "Jared Leto",
    ]),
    q("W którym filmie pada kwestia „Houston, mamy problem”?", "Apollo 13", [
      "Grawitacja",
      "Armageddon",
      "Marsjanin",
    ]),
    // Trudne
    q(
      "Na podstawie której powieści Philipa K. Dicka powstał „Łowca androidów”?",
      "Czy androidy marzą o elektrycznych owcach?",
      ["Ubik", "Raport mniejszości", "Człowiek z Wysokiego Zamku"],
    ),
    q("Za który film Leonardo DiCaprio dostał swojego pierwszego Oscara?", "Zjawa", [
      "Wilk z Wall Street",
      "Incepcja",
      "Titanic",
    ]),
    q(
      "Który polski film jako pierwszy zdobył Oscara dla najlepszego filmu nieanglojęzycznego?",
      "Ida",
      ["Pianista", "Zimna wojna", "Boże Ciało"],
    ),
    q("Kto podkładał głos Osła w polskiej wersji „Shreka”?", "Jerzy Stuhr", [
      "Zbigniew Zamachowski",
      "Cezary Pazura",
      "Wojciech Malajkat",
    ]),
    q(
      "Który film jako pierwszy nieanglojęzyczny zdobył Oscara dla najlepszego filmu?",
      "Parasite",
      ["Roma", "Życie jest piękne", "Przyczajony tygrys, ukryty smok"],
    ),
    q("Jakimi słowami Tony Stark kończy pierwszego „Iron Mana”?", "„Jestem Iron Manem”", [
      "„Działam sam”",
      "„Avengers, zbiórka”",
      "„Kocham cię 3000”",
    ]),
  ],
  blurPictures: [
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/33/Clapperboard%2C_O2_film%2C_September_2008.jpg/960px-Clapperboard%2C_O2_film%2C_September_2008.jpg",
      "Klaps filmowy",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/56/Arriflex_-_35mm_Movie_Camera_-_Kolkata_2012-10-09_1590.JPG/960px-Arriflex_-_35mm_Movie_Camera_-_Kolkata_2012-10-09_1590.JPG",
      "Kamera filmowa",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/21/Counter_of_a_popcorn_shop%2C_Quebec_City.jpg/960px-Counter_of_a_popcorn_shop%2C_Quebec_City.jpg",
      "Popcorn",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/50/Magnifying_glass2.jpg/960px-Magnifying_glass2.jpg",
      "Lupa (detektyw)",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/df/Great_White_Shark_%28Carcharodon_carcharias%29_%2832872319266%29.jpg/960px-Great_White_Shark_%28Carcharodon_carcharias%29_%2832872319266%29.jpg",
      "Rekin („Szczęki”)",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7e/Esqueleto_T-Rex%2C_Expo_Dinosaurios_2023_-_A740951.jpg/960px-Esqueleto_T-Rex%2C_Expo_Dinosaurios_2023_-_A740951.jpg",
      "Dinozaur („Park Jurajski”)",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/84/Vancouver_%28BC%2C_Canada%29%2C_Vancouver_Harbour%2C_Kreuzfahrtschiff_%22Queen_Elizabeth%22_--_2022_--_2177.jpg/960px-Vancouver_%28BC%2C_Canada%29%2C_Vancouver_Harbour%2C_Kreuzfahrtschiff_%22Queen_Elizabeth%22_--_2022_--_2177.jpg",
      "Statek („Titanic”)",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6c/EMI_RM-1B_microphone_%281930s%29%2C_Abbey_Road_Studios.jpg/960px-EMI_RM-1B_microphone_%281930s%29%2C_Abbey_Road_Studios.jpg",
      "Mikrofon",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dc/Mountain_gorilla_%28Gorilla_beringei_beringei%29_female_2.jpg/960px-Mountain_gorilla_%28Gorilla_beringei_beringei%29_female_2.jpg",
      "Goryl („King Kong”)",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5a/Shimokitazawa_Teddy_bears-20091016-RM-191205.jpg/960px-Shimokitazawa_Teddy_bears-20091016-RM-191205.jpg",
      "Miś („Miś” Barei)",
    ),
  ],
  mosaicPictures: [
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ad/Movie_film_35_soundtrack.jpg/960px-Movie_film_35_soundtrack.jpg",
      "Taśma filmowa",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/80/Moscow%2C_Satira_theatre_mask_%2843812407682%29.jpg/960px-Moscow%2C_Satira_theatre_mask_%2843812407682%29.jpg",
      "Maski teatralne",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f3/Collapsible_top_hat_IMGP9692.jpg/960px-Collapsible_top_hat_IMGP9692.jpg",
      "Cylinder",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d7/Les_Parapluies_de_Viborg.jpg/960px-Les_Parapluies_de_Viborg.jpg",
      "Parasol („Deszczowa piosenka”)",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/33/President_Obama_Watches_ASIMO_the_Humanoid_Robot_-_14015494433.jpg/960px-President_Obama_Watches_ASIMO_the_Humanoid_Robot_-_14015494433.jpg",
      "Robot („Terminator”)",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9d/2008-07-27_Sunglasses.jpg/960px-2008-07-27_Sunglasses.jpg",
      "Okulary przeciwsłoneczne („Matrix”)",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/81/Carrion_crow_%28Corvus_corone%29_head.jpg/960px-Carrion_crow_%28Corvus_corone%29_head.jpg",
      "Ptak („Ptaki” Hitchcocka)",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0a/Bodleian_Libraries%2C_Ticket_for_Covent_Garden%2C_1778%2C9.jpg/960px-Bodleian_Libraries%2C_Ticket_for_Covent_Garden%2C_1778%2C9.jpg",
      "Bilet do kina",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/38/Kanematsu_auditorium.jpg/960px-Kanematsu_auditorium.jpg",
      "Sala kinowa",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/65/1930%27s_35mm_Gaumont_Kalee_film_projector._1.jpg/960px-1930%27s_35mm_Gaumont_Kalee_film_projector._1.jpg",
      "Projektor filmowy",
    ),
  ],
};
