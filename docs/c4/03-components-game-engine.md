# C4 — Poziom 3: Diagram Komponentów — Game Session Engine

Rozbicie kontenera `Game Session Engine` (patrz [02-containers.md](02-containers.md)) na komponenty. To serce systemu — tu żyją reguły z [00-zalozenia.md §3](../00-zalozenia.md#3-założenia-biznesowe-funkcjonalne).

```mermaid
C4Component
    title QuizGame — Game Session Engine — Components

    Container_Boundary(gameEngine, "Game Session Engine") {
        Component(sessionLifecycle, "Session Lifecycle Manager", "Domain Service", "Tworzy sesję z quizu, zarządza dołączaniem graczy do lobby, przypisaniem do drużyn, startem/końcem sesji")

        Component(roundOrchestrator, "Round Orchestrator", "Domain Service", "Steruje przechodzeniem między pytaniami/konkurencjami w ramach sesji, zgodnie z kolejnością zdefiniowaną w quizie")

        Component(questionStateMachine, "Question State Machine", "Domain Model", "Maszyna stanów pojedynczego pytania: Prezentacja → Faza zgłoszeń (buzzer) → Rozstrzygnięcie moderatora → [opcjonalnie] Faza ABCD → Zamknięte. Wspólna dla wszystkich typów pytań (rdzeń z §3.4)")

        Component(gameModeStrategy, "Game Mode Strategy", "Strategy Pattern", "Warianty zachowania per typ gry: Quiz klasyczny, Guess the Song, Progressive Reveal, Familiada, Konkurencja customowa — każdy implementuje wspólny interfejs trybu gry")

        Component(buzzerQueue, "Buzzer Queue", "Domain Model", "Rejestruje kolejność zgłoszeń graczy z znacznikiem czasu, wyznacza pierwszego zgłaszającego")

        Component(scoringPolicy, "Scoring Policy", "Domain Service", "Nalicza punkty wg reguł: punkt bazowy, premia za pierwszeństwo, punkty ręczne moderatora (oznaczone osobno), brak punktów dla przeciwnika przy błędnej odpowiedzi w trybie 'kto pierwszy'")

        Component(penaltyPolicy, "Penalty Policy", "Domain Service", "Nalicza konfigurowalne kary czasowe (timeout) dla gracza i jego drużyny przy odrzuconej odpowiedzi w trybie Progressive Reveal")

        Component(timeoutScheduler, "Timeout Scheduler", "Domain Service", "Zarządza konfigurowalnymi limitami czasu: faza ABCD, kary graczy/drużyn, automatyczne przejścia trybu")

        Component(moderatorOverride, "Moderator Override Handler", "Domain Service", "Obsługuje ręczne nadpisanie dowolnego wyniku systemowego przez moderatora na każdym etapie pytania")

        Component(teamScoreAggregator, "Team Score Aggregator", "Domain Service", "Agreguje punkty graczy do wyniku drużyny, zachowując rozbicie na pulę 'systemową' i 'ręczną'")

        Component(gameEventPublisher, "Game Event Publisher", "Port (Outbound)", "Abstrakcja publikacji zdarzeń stanu gry do kanału czasu rzeczywistego — niezależna od konkretnej technologii transportu")
    }

    Container(realtimeChannel, "Kanał czasu rzeczywistego")
    ContainerDb(database, "Baza danych")

    Rel(sessionLifecycle, roundOrchestrator, "Inicjuje pierwszą rundę po starcie sesji")
    Rel(roundOrchestrator, questionStateMachine, "Tworzy i przechodzi przez kolejne pytania")
    Rel(questionStateMachine, gameModeStrategy, "Deleguje zachowanie specyficzne dla typu gry")
    Rel(questionStateMachine, buzzerQueue, "Rejestruje zgłoszenia w fazie buzzer")
    Rel(questionStateMachine, timeoutScheduler, "Planuje/anuluje limity czasu fazy")
    Rel(moderatorOverride, questionStateMachine, "Wymusza zmianę stanu/wyniku")
    Rel(questionStateMachine, scoringPolicy, "Przekazuje rozstrzygnięcie do naliczenia punktów")
    Rel(gameModeStrategy, penaltyPolicy, "Progressive Reveal: zgłasza odrzuconą odpowiedź do naliczenia kary")
    Rel(scoringPolicy, teamScoreAggregator, "Aktualizuje wynik drużyny")
    Rel(penaltyPolicy, timeoutScheduler, "Rejestruje karę czasową gracza/drużyny")
    Rel(sessionLifecycle, teamScoreAggregator, "Inicjalizuje drużyny i konfigurację punktacji")

    Rel(questionStateMachine, gameEventPublisher, "Emituje zmiany stanu pytania")
    Rel(teamScoreAggregator, gameEventPublisher, "Emituje aktualizację wyniku")
    Rel(gameEventPublisher, realtimeChannel, "Publikuje zdarzenie", "implementacja portu")

    Rel(sessionLifecycle, database, "Odczyt quizu / zapis sesji")
    Rel(teamScoreAggregator, database, "Zapis historii punktacji")
```

## Kluczowe wzorce projektowe

| Wzorzec | Gdzie | Po co |
|---|---|---|
| **State Machine** | `Question State Machine` | Jawne, testowalne przejścia między fazami pytania (zgłoszenia → rozstrzygnięcie → ABCD → zamknięte); eliminuje rozproszone flagi boolowskie i magic stringi statusów |
| **Strategy** | `Game Mode Strategy` | Każdy typ gry (Quiz, Guess the Song, Progressive Reveal, Familiada, Custom) implementuje ten sam interfejs trybu gry — dodanie nowego trybu nie modyfikuje istniejącego kodu (Open/Closed Principle) |
| **Policy / Domain Service** | `Scoring Policy`, `Penalty Policy` | Reguły biznesowe punktacji i kar wydzielone z maszyny stanów — pojedyncza odpowiedzialność, łatwe do testowania jednostkowego niezależnie od przepływu sterowania |
| **Ports & Adapters (Hexagonal)** | `Game Event Publisher` | Domena nie zna technologii transportu (WebSocket/Pub-Sub) — zależność jest odwrócona (Dependency Inversion Principle), co ułatwia testy i zmianę infrastruktury bez ruszania reguł gry |
| **Aggregator** | `Team Score Aggregator` | Jedno miejsce odpowiedzialne za spójność sumy drużynowej i rozbicia punktów systemowe/ręczne |

## Mapowanie na wymagania

- Rdzeń buzzer → ABCD z §3.4 → `Question State Machine` + `buzzerQueue` + `timeoutScheduler`.
- Punkt bazowy + premia za pierwszeństwo, brak punktów dla przeciwnika z §3.3 → `Scoring Policy`.
- Progressive Reveal (kary czasowe gracza/drużyny) z §3.4 → `gameModeStrategy` (wariant Progressive Reveal) + `penaltyPolicy`.
- Ręczne nadpisanie wyniku przez moderatora z §3.4 pkt 4 → `Moderator Override Handler`.
- Rozbicie punktów "systemowe" vs "ręczne" z §3.3 → `Team Score Aggregator`.
