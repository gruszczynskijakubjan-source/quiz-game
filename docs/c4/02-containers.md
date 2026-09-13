# C4 — Poziom 2: Diagram Kontenerów (Container)

Rozbicie QuizGame na wdrażalne jednostki. Nazwy technologii w nawiasach są **przykładowe/orientacyjne** — ostateczny wybór jest przedmiotem osobnego dokumentu [01-stack-technologiczny.md](../01-stack-technologiczny.md); diagram ma pokazywać kształt architektury niezależnie od konkretnej technologii.

```mermaid
C4Container
    title QuizGame — Containers

    Person(moderator, "Moderator")
    Person(player, "Gracz")
    Person(author, "Twórca quizu")

    System_Boundary(quizGame, "QuizGame") {
        Container(webClient, "Web Client", "SPA (przeglądarka)", "Wspólny interfejs dla moderatora, gracza i twórcy quizu — widoki: lobby, gra, kreator. Mobile-first dla widoku gracza.")

        Container(apiGateway, "API Application", "Backend HTTP + WebSocket", "Warstwa aplikacji: obsługa żądań REST (CRUD quizów/kont sesji) oraz kanału czasu rzeczywistego (zgłoszenia, stan gry, punktacja)")

        Container(gameEngine, "Game Session Engine", "Moduł domenowy (w procesie API lub wydzielony)", "Rdzeń logiki: maszyny stanów sesji i pytań, reguły punktacji, reguły trybów gry. Opisany szczegółowo na poziomie 3.")

        Container(themeEngine, "Theme Rendering Engine", "Moduł w Web Client", "Interpretuje 'theme contract' i renderuje UI zgodnie z wgranym motywem, bez zależności od logiki gry")

        ContainerDb(database, "Baza danych", "Relacyjna / dokumentowa", "Quizy, pytania, motywy, historia sesji i wyników")

        Container(realtimeChannel, "Kanał czasu rzeczywistego", "WebSocket / Pub-Sub", "Rozgłaszanie zmian stanu gry do wszystkich podłączonych klientów (lobby, buzzer, wyniki na żywo)")
    }

    System_Ext(mediaStorage, "Magazyn plików", "Zasoby motywów, audio, obrazy")

    Rel(moderator, webClient, "Używa", "HTTPS")
    Rel(player, webClient, "Używa", "HTTPS")
    Rel(author, webClient, "Używa (kreator)", "HTTPS")

    Rel(webClient, apiGateway, "Wywołania API (tworzenie quizu, sesji, dołączanie)", "HTTPS/JSON")
    Rel(webClient, realtimeChannel, "Subskrypcja stanu gry / wysyłanie zdarzeń (buzz, odpowiedź)", "WebSocket")

    Rel(apiGateway, gameEngine, "Deleguje logikę sesji/pytań", "wywołanie w procesie / wewnętrzne API")
    Rel(gameEngine, realtimeChannel, "Publikuje zmiany stanu gry", "Pub-Sub")
    Rel(apiGateway, database, "Odczyt/zapis", "SQL / ORM")
    Rel(gameEngine, database, "Zapis wyników i historii", "SQL / ORM")

    Rel(webClient, themeEngine, "Renderuje aktywny motyw", "w procesie")
    Rel(apiGateway, mediaStorage, "Odczyt/zapis zasobów motywów i mediów", "Filesystem / Object Storage API")
    Rel(webClient, mediaStorage, "Pobiera zasoby motywu/mediów", "HTTPS")
```

## Uwagi projektowe

- **`Game Session Engine` jest wydzielony logicznie od `API Application`** nawet jeśli w pierwszej iteracji działają w jednym procesie — to jest granica modułu (bounded context), nie koniecznie osobny serwis. Wydzielenie jako osobny proces/serwis jest możliwe później bez zmiany reszty architektury.
- **`Theme Rendering Engine`** nie zna reguł gry — konsumuje wyłącznie zdarzenia stanu (np. "pokaż pytanie", "pokaż wynik") i "theme contract" (patrz [00-zalozenia.md §3.6](../00-zalozenia.md#36-motywy-themes)). Dzięki temu nowy motyw nie wymaga zmian w kodzie aplikacji.
- **`realtimeChannel`** jest wydzielony koncepcyjnie, aby uwypuklić, że stan gry jest rozgłaszany (broadcast), a nie odpytywany (polling) — kluczowe dla płynności trybu "kto pierwszy" (buzzer).
- W trybie **LAN** wszystkie kontenery poza `Web Client` (który działa w przeglądarkach graczy) mogą działać na jednej maszynie (np. laptop moderatora); w trybie **hostowanym** te same kontenery są wdrażane u dostawcy chmury — architektura nie zakłada różnic.
