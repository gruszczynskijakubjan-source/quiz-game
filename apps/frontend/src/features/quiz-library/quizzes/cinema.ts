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
    p("/pictures/cinema/c-titanic.webp", "„Titanic”"),
    p("/pictures/cinema/c-matrix.webp", "„Matrix”"),
    p("/pictures/cinema/c-jurassic.webp", "„Park Jurajski”"),
    p("/pictures/cinema/c-szczeki.webp", "„Szczęki”"),
    p("/pictures/cinema/c-vader.webp", "Darth Vader („Gwiezdne wojny”)"),
    p("/pictures/cinema/c-ojciec-chrzestny.webp", "„Ojciec chrzestny”"),
    p("/pictures/cinema/c-pulp-fiction.webp", "„Pulp Fiction”"),
    p("/pictures/cinema/c-forrest.webp", "„Forrest Gump”"),
    p("/pictures/cinema/c-terminator.webp", "„Terminator 2”"),
    p("/pictures/cinema/c-delorean.webp", "„Powrót do przyszłości”"),
    p("/pictures/cinema/c-indiana.webp", "Indiana Jones"),
    p("/pictures/cinema/c-et.webp", "„E.T.”"),
    p("/pictures/cinema/c-joker.webp", "„Joker” (2019)"),
    p("/pictures/cinema/c-mroczny-rycerz.webp", "„Mroczny Rycerz”"),
    p("/pictures/cinema/c-gladiator.webp", "„Gladiator”"),
    p("/pictures/cinema/c-kevin.webp", "„Kevin sam w domu”"),
    p("/pictures/cinema/c-krol-lew.webp", "„Król Lew”"),
  ],
  mosaicPictures: [
    p("/pictures/cinema/c-incepcja.webp", "„Incepcja”"),
    p("/pictures/cinema/c-interstellar.webp", "„Interstellar”"),
    p("/pictures/cinema/c-rocky.webp", "„Rocky”"),
    p("/pictures/cinema/c-kiler.webp", "„Kiler”"),
    p("/pictures/cinema/c-mis.webp", "„Miś” (Bareja)"),
    p("/pictures/cinema/c-psy.webp", "„Psy”"),
    p("/pictures/cinema/c-avengers.webp", "„Avengers”"),
    p("/pictures/cinema/c-lsnienie.webp", "„Lśnienie”"),
    p("/pictures/cinema/c-mad-max.webp", "„Mad Max: Na drodze gniewu”"),
    p("/pictures/cinema/c-toy-story.webp", "„Toy Story”"),
    p("/pictures/cinema/c-kraina-lodu.webp", "„Kraina lodu”"),
    p("/pictures/cinema/c-top-gun.webp", "„Top Gun”"),
    p("/pictures/cinema/c-barbie.webp", "„Barbie”"),
    p("/pictures/cinema/c-oppenheimer.webp", "„Oppenheimer”"),
    p("/pictures/cinema/c-szeregowiec.webp", "„Szeregowiec Ryan”"),
    p("/pictures/cinema/c-avatar-film.webp", "„Avatar”"),
  ],
};
