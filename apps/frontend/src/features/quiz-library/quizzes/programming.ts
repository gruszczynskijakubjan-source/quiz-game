import { p, q, type LibraryQuizDefinition } from "../define-library-quiz.js";

/** Ordered easy → medium → hard: questions 1–7 easy, 8–14 medium, 15–20 hard. */
export const programmingQuiz: LibraryQuizDefinition = {
  id: "library-programming",
  title: "Programowanie",
  questions: [
    // Łatwe
    q("Co oznacza skrót HTML?", "HyperText Markup Language", [
      "High Tech Modern Language",
      "Hyperlink Text Management Language",
      "Home Tool Markup Language",
    ]),
    q("Ile bitów ma jeden bajt?", "8", ["4", "16", "32"]),
    q("Który kod odpowiedzi HTTP oznacza „nie znaleziono”?", "404", ["500", "200", "301"]),
    q("Który język ma w logo filiżankę kawy?", "Java", ["Kotlin", "Scala", "C#"]),
    q("Co oznacza skrót API?", "Application Programming Interface", [
      "Advanced Program Integration",
      "Automated Process Instruction",
      "Application Protocol Index",
    ]),
    q("Ile wynosi 2 do potęgi 10?", "1024", ["1000", "2048", "512"]),
    q("Jak nazywa się funkcja, która wywołuje samą siebie?", "Rekurencyjna", [
      "Iteracyjna",
      "Anonimowa",
      "Wirtualna",
    ]),
    // Średnie
    q("Co oznacza skrót SQL?", "Structured Query Language", [
      "Simple Question Language",
      "Sequential Query Logic",
      "System Query Library",
    ]),
    q("Kto stworzył system kontroli wersji Git?", "Linus Torvalds", [
      "Bill Gates",
      "Guido van Rossum",
      "James Gosling",
    ]),
    q("Która struktura danych działa według zasady LIFO?", "Stos", ["Kolejka", "Drzewo", "Graf"]),
    q("Którego portu domyślnie używa HTTPS?", "443", ["80", "8080", "22"]),
    q("Który system liczbowy używa cyfr 0–9 i liter A–F?", "Szesnastkowy", [
      "Ósemkowy",
      "Dwójkowy",
      "Dwunastkowy",
    ]),
    q("Jak rozwija się skrót CRUD?", "Create, Read, Update, Delete", [
      "Copy, Run, Upload, Deploy",
      "Compile, Render, Update, Debug",
      "Create, Return, Use, Drop",
    ]),
    q("Który protokół zamienia nazwę domeny na adres IP?", "DNS", ["DHCP", "FTP", "SMTP"]),
    q("Które polecenie tworzy nową gałąź i od razu się na nią przełącza?", "git checkout -b", [
      "git branch -m",
      "git merge --new",
      "git init -b",
    ]),
    // Trudne
    q("Jaką złożoność czasową ma wyszukiwanie binarne?", "O(log n)", ["O(n)", "O(1)", "O(n²)"]),
    q("W którym roku powstał język C?", "1972", ["1965", "1980", "1991"]),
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
    q(
      "Który wzorzec projektowy pozwala obiektom subskrybować zdarzenia innego obiektu?",
      "Obserwator",
      ["Fabryka", "Dekorator", "Adapter"],
    ),
    q("Które polecenie SQL usuwa całą tabelę razem z jej strukturą?", "DROP TABLE", [
      "DELETE",
      "TRUNCATE",
      "REMOVE",
    ]),
    q("Co robi polecenie git stash?", "Odkłada niezatwierdzone zmiany na bok", [
      "Usuwa ostatni commit",
      "Scala dwie gałęzie",
      "Wysyła zmiany na serwer",
    ]),
  ],
  blurPictures: [
    p("/pictures/programming/p-torvalds.webp", "Linus Torvalds (Linux)"),
    p("/pictures/programming/p-gates.webp", "Bill Gates (Microsoft)"),
    p("/pictures/programming/p-jobs.webp", "Steve Jobs (Apple)"),
    p("/pictures/programming/p-zuckerberg.webp", "Mark Zuckerberg (Facebook)"),
    p("/pictures/programming/p-lovelace.webp", "Ada Lovelace"),
    p("/pictures/programming/p-turing.webp", "Alan Turing"),
    p("/pictures/programming/p-hopper.webp", "Grace Hopper"),
    p("/pictures/programming/p-guido.webp", "Guido van Rossum (Python)"),
    p("/pictures/programming/p-eniac.webp", "ENIAC"),
    p("/pictures/programming/p-enigma.webp", "Enigma"),
    p("/pictures/programming/p-karta.webp", "Karta perforowana"),
    p("/pictures/programming/p-c64.webp", "Commodore 64"),
    p("/pictures/programming/p-raspberry.webp", "Raspberry Pi"),
    p("/pictures/programming/p-arduino.webp", "Arduino"),
    p("/pictures/programming/p-chip.webp", "Procesor"),
  ],
  mosaicPictures: [
    p("/pictures/programming/p-serwerownia.webp", "Serwerownia (centrum danych)"),
    p("/pictures/programming/p-mechaniczna.webp", "Klawiatura mechaniczna"),
    p("/pictures/programming/p-bsod.webp", "Niebieski ekran śmierci (BSOD)"),
    p("/pictures/programming/p-bliss.webp", "Tapeta „Bliss” (Windows XP)"),
    p("/pictures/programming/p-clippy.webp", "Spinacz Clippy (MS Office)"),
    p("/pictures/programming/p-matrix-kod.webp", "Kod z „Matriksa”"),
    p("/pictures/programming/p-vim.webp", "Vim"),
    p("/pictures/programming/p-vscode.webp", "Visual Studio Code"),
    p("/pictures/programming/p-tux.webp", "Tux (Linux)"),
    p("/pictures/programming/p-ferris.webp", "Ferris (Rust)"),
    p("/pictures/programming/p-docker.webp", "Wieloryb Moby (Docker)"),
    p("/pictures/programming/p-python.webp", "Python"),
    p("/pictures/programming/p-octocat.webp", "Octocat (GitHub)"),
    p("/pictures/programming/p-android.webp", "Android"),
  ],
};
