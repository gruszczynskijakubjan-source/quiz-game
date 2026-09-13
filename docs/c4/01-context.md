# C4 — Poziom 1: Diagram Kontekstu (System Context)

Pokazuje QuizGame jako całość i jego relacje z użytkownikami oraz systemami zewnętrznymi.

```mermaid
C4Context
    title QuizGame — System Context

    Person(moderator, "Moderator / Prowadzący", "Zarządza sesją gry, rozstrzyga odpowiedzi, przyznaje punkty")
    Person(player, "Gracz", "Dołącza do sesji z telefonu/laptopa, zgłasza się i odpowiada")
    Person(author, "Twórca quizu", "Tworzy quizy, konkurencje i motywy graficzne w kreatorze")

    System(quizGame, "QuizGame", "Aplikacja do prowadzenia quizów/gier na żywo: lobby, sesje, punktacja, kreator, motywy")

    System_Ext(mediaStorage, "Magazyn plików", "Przechowuje zasoby motywów i multimedia pytań (audio/obrazy) — lokalny dysk lub obiektowy storage w chmurze")
    System_Ext(hostingPlatform, "Platforma hostingowa", "Środowisko uruchomieniowe w trybie globalnym (chmura) — alternatywa dla uruchomienia lokalnego w LAN")

    Rel(moderator, quizGame, "Tworzy/steruje sesją", "HTTPS / WebSocket")
    Rel(player, quizGame, "Dołącza do lobby, zgłasza się, odpowiada", "HTTPS / WebSocket")
    Rel(author, quizGame, "Tworzy quizy i motywy", "HTTPS")
    Rel(quizGame, mediaStorage, "Odczyt/zapis zasobów motywów i mediów", "Filesystem / Object Storage API")
    Rel(quizGame, hostingPlatform, "Wdrożenie w trybie globalnym", "Deploy")
```

## Kluczowa decyzja architektoniczna wynikająca z tego poziomu

System musi działać identycznie niezależnie od tego, czy `hostingPlatform` to laptop moderatora w sieci LAN, czy zewnętrzny dostawca chmury — stąd wymóg pełnej konfigurowalności przez zmienne środowiskowe i brak twardych zależności od konkretnego dostawcy (patrz [00-zalozenia.md](../00-zalozenia.md#21-wdrożenie--dostępność)).
