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
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e5/Python-regius-kopf-k%C3%B6nigspython.jpg/960px-Python-regius-kopf-k%C3%B6nigspython.jpg",
      "Wąż (Python)",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/24/Espresso_Coffee_01.jpg/960px-Espresso_Coffee_01.jpg",
      "Kawa (Java)",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a0/Christmas_Island_Red_Crab.jpg/960px-Christmas_Island_Red_Crab.jpg",
      "Krab (Rust)",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1d/Penguin_in_Antarctica_jumping_out_of_the_water.jpg/960px-Penguin_in_Antarctica_jumping_out_of_the_water.jpg",
      "Pingwin (Linux)",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/03/Humpback_whale_%28Megaptera_novaeangliae%29_calf_Moorea_2.jpg/960px-Humpback_whale_%28Megaptera_novaeangliae%29_calf_Moorea_2.jpg",
      "Wieloryb (Docker)",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2d/Close-up_view_of_a_bioluminescent_beetle_Elateroidea.jpg/960px-Close-up_view_of_a_bioluminescent_beetle_Elateroidea.jpg",
      "Robak (bug)",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a0/2023_Dyskietki_Verbatim_DataLifePlus.jpg/960px-2023_Dyskietki_Verbatim_DataLifePlus.jpg",
      "Dyskietka (zapisz)",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c4/Backlit_keyboard.jpg/960px-Backlit_keyboard.jpg",
      "Klawiatura",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5d/Arcoxia_Mini_Optical_Mouse_-_optical_mouse_sensor_C1165-2350.jpg/960px-Arcoxia_Mini_Optical_Mouse_-_optical_mouse_sensor_C1165-2350.jpg",
      "Myszka",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c4/Red_Fox_drinking_from_a_lake_in_Gennevilliers%2C_France.jpg/960px-Red_Fox_drinking_from_a_lake_in_Gennevilliers%2C_France.jpg",
      "Lis (Firefox)",
    ),
  ],
  mosaicPictures: [
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d5/African_bush_elephants_%28Loxodonta_africana%29_female_with_six-week-old_baby.jpg/960px-African_bush_elephants_%28Loxodonta_africana%29_female_with_six-week-old_baby.jpg",
      "Słoń (PHP / PostgreSQL)",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/90/Cumulus_humilis_-_39.jpg/960px-Cumulus_humilis_-_39.jpg",
      "Chmura (cloud)",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/32/Love_padlocks_on_the_Butchers%27_Bridge_%28Ljubljana%29.jpg/960px-Love_padlocks_on_the_Butchers%27_Bridge_%28Ljubljana%29.jpg",
      "Kłódka (bezpieczeństwo)",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/93/SIFY_Gachibowli_Hyderabad_India_Nov22_A7C_04695.jpg/960px-SIFY_Gachibowli_Hyderabad_India_Nov22_A7C_04695.jpg",
      "Serwerownia",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/34/EIZO_Foris_FG2421_VGA_computer_monitor_displaying_test_pattern.png/960px-EIZO_Foris_FG2421_VGA_computer_monitor_displaying_test_pattern.png",
      "Monitor",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4a/Western_Digital_WD93044A_PCB_top_view.jpg/960px-Western_Digital_WD93044A_PCB_top_view.jpg",
      "Płytka drukowana",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/10/Hoyt%27s_A_bunch_of_keys_polished_up_to_date._LCCN2014636414.jpg/960px-Hoyt%27s_A_bunch_of_keys_polished_up_to_date._LCCN2014636414.jpg",
      "Klucze (klucz API)",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/54/Kullu_Valley%2C_Vashisht%2C_Manali%2C_Apples%2C_India.jpg/960px-Kullu_Valley%2C_Vashisht%2C_Manali%2C_Apples%2C_India.jpg",
      "Jabłko (Apple)",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c6/Lamp_with_lit_incandescent_light_bulb_and_black_background.jpg/960px-Lamp_with_lit_incandescent_light_bulb_and_black_background.jpg",
      "Żarówka (pomysł)",
    ),
    p(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ef/Observatorio_espacial_ALMA%2C_Atacama%2C_Chile%2C_2016-02-06%2C_DD_10.JPG/960px-Observatorio_espacial_ALMA%2C_Atacama%2C_Chile%2C_2016-02-06%2C_DD_10.JPG",
      "Antena",
    ),
  ],
};
