# Dobór bibliotek — Node.js + TypeScript (backend i frontend)

Decyzja: **backend Node.js/TypeScript + frontend TypeScript (SPA)**. Ten dokument proponuje konkretne biblioteki per obszar, z naciskiem na **uwspólnienie backendu i frontu** (jeden język, współdzielone typy/kontrakty, spójne narzędzia jakości kodu) — bezpośrednio wspiera wymóg z [00-zalozenia.md §2.2](00-zalozenia.md#22-jakość-kodu).

## 1. Monorepo — spina wszystko w jedno

| Wybór | Dlaczego |
|---|---|
| **pnpm workspaces** (menedżer pakietów) | Szybszy i oszczędniejszy niż npm/yarn, natywne wsparcie dla workspace'ów, standard w nowoczesnych monorepo TS |
| **Turborepo** (orkiestracja buildów/cache) | Prosty config (jeden plik `turbo.json`), cache'owanie zadań (build/test/lint) między pakietami, dużo lżejszy start niż Nx — wystarczający dla 3 pakietów (`backend`, `frontend`, `contracts`) |

```
quiz-game/
├── apps/
│   ├── backend/      # API + Game Engine + WebSocket
│   └── frontend/     # SPA
├── packages/
│   └── contracts/    # współdzielone typy DTO, schematy walidacji, definicje zdarzeń WS
├── package.json
├── pnpm-workspace.yaml
└── turbo.json
```

## 2. Kontrakt backend ↔ frontend — najważniejsza decyzja "uwspólniająca"

To jest kluczowe dla "samodokumentującego się" kodu: typy nie mogą się rozjeżdżać między warstwami.

| Wybór | Dlaczego |
|---|---|
| **Zod** (schematy walidacji + wnioskowanie typów) w `packages/contracts` | Jedno źródło prawdy: definiujesz schemat raz (`BuzzEventSchema`), z niego wynika **i** typ TypeScript (`z.infer<...>`), **i** walidacja runtime po obu stronach (backend waliduje przychodzące zdarzenia, frontend dostaje pewność typu) — eliminuje ręczne przepisywanie interfejsów i magic stringi nazw pól |
| **tRPC** dla warstwy REST/RPC (operacje "administracyjne": tworzenie quizu, sesji, dołączanie) | Pełne end-to-end typowanie bez generowania kodu (jak przy OpenAPI) i bez pisania osobnego klienta HTTP — wywołanie na froncie (`trpc.session.create.mutate(...)`) jest typowane dokładnie jak funkcja backendu. Alternatywa: REST + OpenAPI (`openapi-typescript`), jeśli zależy Ci na czystszym "podręcznikowym" REST w portfolio — tRPC jest szybszy do rozwoju, REST jest bardziej rozpoznawalny/uniwersalny |
| **Współdzielone typy zdarzeń WebSocket** w `packages/contracts` (nie tRPC — tRPC nie jest naturalny dla WS pub/sub w tym kształcie) | Backend i frontend importują te same definicje `BuzzerQueueUpdatedEvent`, `QuestionStateChangedEvent` z jednego miejsca — zero duplikacji nazw zdarzeń |

## 3. Backend

| Obszar | Wybór | Dlaczego |
|---|---|---|
| **Framework HTTP/DI** | **NestJS** (na Express lub Fastify pod spodem — Fastify jako adapter dla wydajności) | Wbudowany kontener Dependency Injection, moduły, dekoratory — wymusza podział na warstwy (Controller/Service/Repository) niemal "z automatu", co bezpośrednio realizuje wymóg SOLID z założeń. Samo Express jest zbyt nisko poziomowe — DI, walidację, strukturę modułów musiałbyś budować ręcznie, co zwiększa ryzyko rozjazdu architektury |
| **WebSocket / realtime** | **Socket.IO** (`@nestjs/websockets` + adapter Socket.IO) | Natywna integracja z NestJS (Gateways), wbudowana obsługa pokoi (rooms) — czysto mapuje się na `session:{code}` z [dokumentu porównania](02-backend-frontend-split-elixir-vs-typescript.md). Do skalowania poziomego: **`@socket.io/redis-adapter`**, gdy zajdzie potrzeba wielu instancji backendu |
| **ORM / baza danych** | **Prisma** + **PostgreSQL** | Najlepsze DX i typowanie w ekosystemie TS (typy generowane ze schematu), czytelne migracje, dobrze się dokumentuje samo przez schema.prisma — wspiera "samodokumentujący się kod" |
| **Walidacja wejścia HTTP** | **Zod** (przez `nestjs-zod` zamiast wbudowanego `class-validator`) | Spójność z warstwą kontraktów (punkt 2) — jeden mechanizm walidacji w całym projekcie zamiast dwóch różnych (class-validator dla REST, Zod dla WS) |
| **Konfiguracja (LAN vs hosting)** | **`@nestjs/config`** + Zod do walidacji zmiennych środowiskowych | Egzekwuje na starcie aplikacji, że wymagane zmienne (port, adres bazy, itd.) są ustawione i poprawnego typu — zero "magicznych" fallbacków w kodzie |
| **Logi** | **Pino** (`nestjs-pino`) | Szybki, strukturalny JSON log — czytelny zarówno lokalnie (LAN), jak i w agregatorach logów na hostingu |

## 4. Frontend

| Obszar | Wybór | Dlaczego |
|---|---|---|
| **Framework UI** | **React 18 + TypeScript**, bundler **Vite** | Najszybszy dev-loop, natywne wsparcie TS, ekosystem pod animacje i realtime jest tu największy |
| **Stan gry (client state)** | **Zustand** | Minimalna ilość boilerplate'u względem Redux, ale wciąż jawna, testowalna struktura store'ów (np. osobny store na sesję gry, osobny na UI lobby) — unika "chaotycznego" `useState` rozrzuconego po komponentach |
| **Stan serwera / synchronizacja z WS** | **TanStack Query** (dla części REST/tRPC) + własny, cienki adapter Socket.IO zasilający store Zustand zdarzeniami | TanStack Query daje cache/retry/loading states "za darmo" dla operacji REST/RPC; zdarzenia WS aktualizują stan gry na żywo — rozdzielenie tych dwóch mechanizmów odzwierciedla ich różną naturę (żądanie/odpowiedź vs strumień zdarzeń) |
| **"Fajerwerki" — animacje** | **Framer Motion** (przejścia UI, wejścia/wyjścia komponentów, animowany buzzer) + **Canvas/WebGL przez PixiJS lub czysty Canvas API** wyłącznie dla efektów specjalnych motywów (np. cząsteczki, progresywne odsłanianie obrazu) | Framer Motion pokrywa 90% potrzeb (płynne UI) bez wychodzenia poza deklaratywny React; Pixi/Canvas tylko tam, gdzie DOM naprawdę nie wystarczy (masowe animowane elementy, efekty pikselowe) — nie mieszaj tych dwóch bez potrzeby |
| **Styling + silnik motywów** | **Tailwind CSS** dla warstwy narzędziowej UI + **CSS Custom Properties** jako "theme contract" (motyw = zestaw zmiennych CSS + zasoby + config JSON, wgrywany w runtime) | Tailwind nie blokuje dynamicznej podmiany motywu, bo motyw działa na poziomie zmiennych CSS (`--theme-accent`, `--theme-font-display`), które Tailwind i tak konsumuje. To bezpośrednia realizacja "theme contract" z [00-zalozenia.md §3.6](00-zalozenia.md#36-motywy-themes) |
| **Testy komponentów** | **Vitest + React Testing Library** | Vitest współdzieli konfigurację z Vite (ten sam silnik), szybszy niż Jest w tym środowisku |

## 5. Wspólne dla całego monorepo — wymuszanie jakości kodu

To jest miejsce, gdzie realnie **egzekwujesz** zasady z [00-zalozenia.md §2.2](00-zalozenia.md#22-jakość-kodu), a nie tylko o nich pamiętasz.

| Narzędzie | Reguła / rola |
|---|---|
| **ESLint** + `@typescript-eslint` | `no-magic-numbers` (włączone i wymuszone), `no-explicit-any`, `explicit-function-return-type` — zero domyślnych `any`, zero nienazwanych liczb w kodzie |
| **`eslint-plugin-sonarjs`** | Wykrywa nadmierną złożoność funkcji, duplikaty logiki, zagnieżdżenia — pilnuje SOLID/Single Responsibility na poziomie lintera, nie tylko code review |
| **Prettier** | Formatowanie, żeby review skupiał się na logice, nie na stylu |
| **Husky + lint-staged** | Blokuje commit, jeśli lint/testy nie przechodzą — dyscyplina wymuszona narzędziowo, nie tylko dobrą wolą |
| **TypeScript `strict: true`** (wspólny `tsconfig.base.json`) | `strictNullChecks`, `noImplicitAny`, `noUncheckedIndexedAccess` — maksymalne wykorzystanie systemu typów jako dokumentacji |
| **Vitest** (backend i frontend ten sam runner) | Jeden mechanizm testowy w całym repo zamiast Jest na backendzie i czegoś innego na froncie |

## 6. Podsumowanie stosu

```
Backend:   NestJS (Fastify) + Socket.IO + Prisma/PostgreSQL + Zod + Pino
Frontend:  React + Vite + Zustand + TanStack Query + Framer Motion + Tailwind
Współdzielone: Zod schematy w packages/contracts, tRPC dla REST/RPC, TypeScript strict
Jakość:    ESLint (no-magic-numbers, sonarjs) + Prettier + Husky + Vitest wszędzie
Monorepo:  pnpm workspaces + Turborepo
```

Wszystko w jednym języku (TypeScript), z jednym źródłem prawdy dla typów (`packages/contracts`) i jednym zestawem narzędzi jakości na cały projekt — to bezpośrednio odpowiada na potrzebę "uwspólnienia" backendu i frontu.
