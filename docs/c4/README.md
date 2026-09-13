# Dokumentacja architektury C4

1. [Kontekst systemu](01-context.md) — QuizGame i jego otoczenie (użytkownicy, systemy zewnętrzne).
2. [Kontenery](02-containers.md) — podział na wdrażalne jednostki (Web Client, API, Game Engine, kanał realtime, baza, silnik motywów).
3. [Komponenty — Game Session Engine](03-components-game-engine.md) — rozbicie rdzenia logiki gry na komponenty i wzorce projektowe.

Diagramy w formacie [Mermaid C4](https://mermaid.js.org/syntax/c4.html) — renderują się natywnie w podglądzie Markdown na GitHubie.

Diagram dynamiczny (sekwencja pytania buzzer → ABCD) oraz poziom komponentów dla `Theme Rendering Engine` i `API Application` zostaną dodane w kolejnej iteracji, gdy ustalimy stos technologiczny.
