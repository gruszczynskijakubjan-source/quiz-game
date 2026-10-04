import { p, q, type LibraryQuizDefinition } from "../define-library-quiz.js";

/** Ordered easy → medium → hard: questions 1–7 easy, 8–14 medium, 15–20 hard. */
export const cinemaQuiz: LibraryQuizDefinition = {
  id: "library-cinema",
  title: "Kinematografia",
  pictureBackdrop: ["#121212", "#5c4a32"],
  questions: [
    // Łatwe
    q("Jak nazywa się najsłynniejsza nagroda Amerykańskiej Akademii Filmowej?", "Oscar", [
      "Złoty Glob",
      "Złota Palma",
      "BAFTA",
    ]),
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
    q("Na którym festiwalu przyznaje się Złotą Palmę?", "W Cannes", [
      "W Wenecji",
      "W Berlinie",
      "Na Sundance",
    ]),
    q("Kto skomponował muzykę do „Gwiezdnych wojen”?", "John Williams", [
      "Hans Zimmer",
      "Ennio Morricone",
      "Howard Shore",
    ]),
    q("Kto zagrał Holly Golightly w „Śniadaniu u Tiffany'ego”?", "Audrey Hepburn", [
      "Marilyn Monroe",
      "Grace Kelly",
      "Elizabeth Taylor",
    ]),
    // Średnie
    q("W którym filmie Rick żegna Ilsę na lotnisku w Maroku?", "Casablanca", [
      "Obywatel Kane",
      "Sokół maltański",
      "Wielki sen",
    ]),
    q("Który polski reżyser zdobył Oscara za reżyserię „Pianisty”?", "Roman Polański", [
      "Andrzej Wajda",
      "Krzysztof Kieślowski",
      "Agnieszka Holland",
    ]),
    q("Kto zagrał detektywa Sama Spade'a w „Sokole maltańskim” (1941)?", "Humphrey Bogart", [
      "James Cagney",
      "Robert Mitchum",
      "Cary Grant",
    ]),
    q("Który kolor NIE należy do trylogii „Trzy kolory” Kieślowskiego?", "Zielony", [
      "Niebieski",
      "Biały",
      "Czerwony",
    ]),
    q("Kto wyreżyserował „Łowcę androidów” (1982)?", "Ridley Scott", [
      "Stanley Kubrick",
      "Steven Spielberg",
      "George Lucas",
    ]),
    q("Jakie słowo wypowiada umierający Charles Foster Kane?", "Rosebud", [
      "Xanadu",
      "Charlie",
      "Susan",
    ]),
    q("Ile Oscarów zdobył „Titanic” Jamesa Camerona?", "11", ["9", "12", "7"]),
    // Trudne
    q(
      "W którym filmie Billy'ego Wildera z 1944 roku pojawia się femme fatale Phyllis Dietrichson?",
      "Podwójne ubezpieczenie",
      ["Bulwar Zachodzącego Słońca", "Pół żartem, pół serio", "Garsoniera"],
    ),
    q("Który film zdobył pierwszego w historii Oscara dla najlepszego filmu?", "Skrzydła", [
      "Casablanca",
      "Przeminęło z wiatrem",
      "Ben-Hur",
    ]),
    q(
      "Z którego nurtu kina niemieckiego film noir przejął ostre cienie i kontrasty?",
      "Z ekspresjonizmu",
      ["Z neorealizmu", "Z Nowej Fali", "Z Dogmy 95"],
    ),
    q(
      "Który film Orsona Wellesa z 1958 roku otwiera słynne długie ujęcie bez cięcia?",
      "Dotyk zła",
      ["Obywatel Kane", "Dama z Szanghaju", "Proces"],
    ),
    q("Kto wyreżyserował neo-noir „Chinatown” (1974)?", "Roman Polański", [
      "Francis Ford Coppola",
      "Martin Scorsese",
      "Sidney Lumet",
    ]),
    q(
      "Jak nazywa się technika, w której ostre są jednocześnie pierwszy i dalekie plany kadru?",
      "Głęboka ostrość",
      ["Montaż równoległy", "Zbliżenie", "Najazd kamery"],
    ),
  ],
  blurPictures: [
    p("🎬", "Klaps filmowy"),
    p("🎥", "Kamera filmowa"),
    p("🍿", "Popcorn"),
    p("🕵️", "Detektyw"),
    p("🦈", "Rekin („Szczęki”)"),
    p("🦖", "Dinozaur („Park Jurajski”)"),
    p("🚢", "Statek („Titanic”)"),
    p("👽", "Kosmita („E.T.”)"),
    p("🦍", "Goryl („King Kong”)"),
    p("🧸", "Miś („Miś” Barei)"),
  ],
  mosaicPictures: [
    p("🎞️", "Taśma filmowa"),
    p("🎭", "Maski teatralne"),
    p("🎩", "Cylinder"),
    p("🌂", "Parasol („Deszczowa piosenka”)"),
    p("🤖", "Robot („Terminator”)"),
    p("🕶️", "Okulary przeciwsłoneczne („Matrix”)"),
    p("🐦", "Ptak („Ptaki” Hitchcocka)"),
    p("🎟️", "Bilet do kina"),
    p("🔦", "Latarka"),
    p("🏆", "Statuetka (nagroda)"),
  ],
};
