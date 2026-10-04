import { p, q, type LibraryQuizDefinition } from "../define-library-quiz.js";

/** Ordered easy → medium → hard: questions 1–7 easy, 8–14 medium, 15–20 hard. */
export const programmingQuiz: LibraryQuizDefinition = {
  id: "library-programming",
  title: "Programowanie",
  pictureBackdrop: ["#0b1020", "#1c5a6b"],
  questions: [
    // Łatwe
    q("Co oznacza skrót HTML?", "HyperText Markup Language", [
      "High Tech Modern Language",
      "Hyperlink Text Management Language",
      "Home Tool Markup Language",
    ]),
    q("W jakim języku opisuje się wygląd stron internetowych?", "CSS", ["SQL", "PHP", "XML"]),
    q("Ile bitów ma jeden bajt?", "8", ["4", "16", "32"]),
    q("Który język programowania wziął nazwę od grupy komików Monty Python?", "Python", [
      "Ruby",
      "Perl",
      "Go",
    ]),
    q("Jaka wartość logiczna jest przeciwieństwem true?", "false", ["null", "undefined", "void"]),
    q("Który kod odpowiedzi HTTP oznacza „nie znaleziono”?", "404", ["500", "200", "301"]),
    q("Który język ma w logo filiżankę kawy?", "Java", ["Kotlin", "Scala", "C#"]),
    // Średnie
    q("Kto stworzył system kontroli wersji Git?", "Linus Torvalds", [
      "Bill Gates",
      "Guido van Rossum",
      "James Gosling",
    ]),
    q("Co oznacza skrót SQL?", "Structured Query Language", [
      "Simple Question Language",
      "Sequential Query Logic",
      "System Query Library",
    ]),
    q("Która struktura danych działa według zasady LIFO?", "Stos", ["Kolejka", "Drzewo", "Graf"]),
    q("Jaką złożoność czasową ma wyszukiwanie binarne?", "O(log n)", ["O(n)", "O(1)", "O(n²)"]),
    q("Który język ma maskotkę – kraba o imieniu Ferris?", "Rust", ["Go", "Swift", "Zig"]),
    q("Co rozwija się w skrócie zasady DRY?", "Don't Repeat Yourself", [
      "Do Run Yearly",
      "Debug, Refactor, Yield",
      "Data Reads You",
    ]),
    q("Kto jest uważany za pierwszą programistkę w historii?", "Ada Lovelace", [
      "Grace Hopper",
      "Margaret Hamilton",
      "Hedy Lamarr",
    ]),
    // Trudne
    q("Co zwraca w JavaScripcie wyrażenie typeof null?", '"object"', [
      '"null"',
      '"undefined"',
      '"number"',
    ]),
    q("Jaki jest wynik 0.1 + 0.2 === 0.3 w JavaScripcie?", "false", ["true", "undefined", "NaN"]),
    q("W którym roku powstał język C?", "1972", ["1965", "1980", "1991"]),
    q(
      "Jak nazywa się słynny otwarty problem informatyki o klasach złożoności obliczeniowej?",
      "P vs NP",
      ["Problem stopu", "Hipoteza Riemanna", "Twierdzenie Gödla"],
    ),
    q("Co robi polecenie git rebase?", "Przenosi commity na nową bazę", [
      "Usuwa gałąź",
      "Tworzy commit scalający",
      "Cofa ostatni commit",
    ]),
    q(
      "Jak nazywa się wzorzec, w którym obiekt ma tylko jedną instancję w całym programie?",
      "Singleton",
      ["Fabryka", "Obserwator", "Adapter"],
    ),
  ],
  blurPictures: [
    p("🐍", "Wąż (Python)"),
    p("☕", "Kawa (Java)"),
    p("🦀", "Krab (Rust)"),
    p("🐧", "Pingwin (Linux)"),
    p("🐳", "Wieloryb (Docker)"),
    p("🐛", "Robak (bug)"),
    p("💾", "Dyskietka (zapisz)"),
    p("⌨️", "Klawiatura"),
    p("🖱️", "Myszka"),
    p("🦊", "Lis (Firefox)"),
  ],
  mosaicPictures: [
    p("🐘", "Słoń (PHP / PostgreSQL)"),
    p("☁️", "Chmura (cloud)"),
    p("🔒", "Kłódka (bezpieczeństwo)"),
    p("🤖", "Robot (AI)"),
    p("🖥️", "Monitor"),
    p("⚛️", "Atom (React)"),
    p("🔑", "Klucz (klucz API)"),
    p("🍎", "Jabłko (Apple)"),
    p("💡", "Żarówka (pomysł)"),
    p("📡", "Antena"),
  ],
};
