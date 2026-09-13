# Propozycje stosu technologicznego

Kryteria wynikające z [00-zalozenia.md](00-zalozenia.md):

- Musi działać identycznie w trybie LAN (jeden proces na laptopie) i hostowanym (chmura) → preferowany jeden deployowalny artefakt / mała liczba usług.
- Silne wsparcie dla komunikacji czasu rzeczywistego (WebSocket) — buzzer musi być natychmiastowy.
- Ekosystem sprzyjający czystej architekturze (DI, typowanie statyczne, testowalność) — wspiera wymóg SOLID i braku magic numbers.
- Wartość portfolio — technologie na tyle powszechne/rozpoznawalne, by były czytelne dla rekrutera, ale pozwalające pokazać kunszt architektoniczny.

Poniżej trzy realistyczne opcje + jedna "ambitna". Każda spełnia wymagania funkcjonalne — różnią się kosztem nauki, "wow-efektem" portfolio i wygodą hostingu.

---

## Opcja A — TypeScript full-stack (Node.js + React) [rekomendowana]

- **Backend**: Node.js + TypeScript, framework **NestJS** (DI natywnie wbudowane, moduły, dekoratory — ułatwia SOLID out-of-the-box) lub lżej: Fastify + ręczny kontener DI.
- **Realtime**: Socket.IO albo natywne `ws` + własna warstwa Pub-Sub (spójne z portem `Game Event Publisher` z C4 poziom 3).
- **Frontend**: React + TypeScript, Vite, stan gry przez np. Zustand/Redux Toolkit; styling np. Tailwind + system motywów jako osobna warstwa (CSS variables/tokens ładowane dynamicznie — pasuje do "theme contract").
- **Baza danych**: PostgreSQL (Docker lokalnie / plik SQLite jako fallback w trybie czysto LAN bez Dockera) przez ORM (Prisma lub TypeORM — dobre wsparcie typów).
- **Monorepo**: jeden repozytorium, np. Turborepo/Nx, pakiety `domain`, `api`, `web`, `contracts` (współdzielone typy DTO) — bardzo czytelnie pokazuje warstwy z C4.
- **Hosting**: Railway / Render / Fly.io (łatwy deploy kontenera Node + Postgres za darmo/tanio), tryb LAN: `npm run start` na laptopie + telefony łączą się po IP w sieci.

**Plusy**: jeden język (TS) we wszystkich warstwach → łatwiej utrzymać spójne typy DTO między backendem a frontendem (istotne przy złożonym stanie gry); ogromna społeczność; najniższy próg wejścia do hostingu; TypeScript dobrze wymusza brak "magic" przez typowanie.
**Minusy**: wymaga dyscypliny, żeby nie "rozjechać" architektury (NestJS pomaga, ale trzeba pilnować granic modułów).

---

## Opcja B — .NET (C#) backend + React frontend

- **Backend**: ASP.NET Core (C#), **SignalR** do realtime (natywne, bardzo dojrzałe rozwiązanie do dokładnie tego scenariusza: broadcast stanu gry do wielu klientów).
- **Frontend**: React + TypeScript (jak w opcji A) lub Blazor, jeśli zależy Ci na jednym języku (C#) na całej długości — kosztem mniejszej popularności Blazora w portfolio.
- **Baza danych**: PostgreSQL lub SQL Server przez Entity Framework Core.
- **Architektura**: C# + ASP.NET Core naturalnie prowadzi do Clean Architecture / warstw (Domain, Application, Infrastructure, API) — bardzo dobrze mapuje się na diagramy C4 z tego repo, silne wsparcie DI wbudowane we framework.
- **Hosting**: Azure App Service / Fly.io / Render (kontener); LAN: `dotnet run` lokalnie.

**Plusy**: C# ma bardzo dojrzałe narzędzia do wymuszania czystej architektury i analizy statycznej (Roslyn analyzers mogą dosłownie zablokować magic numbers w CI); SignalR to "podręcznikowe" rozwiązanie akurat dla tego typu gry live.
**Minusy**: dwa języki (C# + TS na froncie) jeśli nie wybierzesz Blazora; nieco mniej "modne" w polskim rynku startupowym niż Node/TS, choć bardzo cenione w korpo/enterprise.

---

## Opcja C — Python (backend) + React frontend

- **Backend**: FastAPI + **WebSockets** natywnie wspierane, ewentualnie Django Channels jeśli wolisz pełny framework.
- **Frontend**: React + TypeScript.
- **Baza danych**: PostgreSQL przez SQLAlchemy (2.0, z pełnym typowaniem) + Alembic (migracje).
- **Architektura**: FastAPI nie narzuca struktury — trzeba samodzielnie zbudować warstwy (Domain/Application/Infra), co jest dobrym ćwiczeniem pod SOLID, ale wymaga więcej dyscypliny niż NestJS/ASP.NET.
- **Hosting**: Render / Fly.io / Railway.

**Plusy**: Python dobrze się czyta (wpisuje się w "czytelność > zwięzłość"); dobra opcja jeśli chcesz pokazać wszechstronność (inny język niż JS w portfolio) albo planujesz kiedyś dokładać coś AI-owego (np. generowanie pytań) — naturalne środowisko.
**Minusy**: typowanie w Pythonie jest opcjonalne/miejscami "protezowane" (mypy) — łatwiej o nieczystości niż w TS/C#; dwa języki (Python + TS).

---

## Opcja D — "Ambitna": Elixir + Phoenix (LiveView)

- **Backend + częściowo frontend**: Elixir/Phoenix, z **Phoenix Channels** (framework zaprojektowany dokładnie pod masowy realtime, aktorowy model BEAM idealny do wielu równoległych sesji gry) i opcjonalnie **LiveView** zamiast osobnego SPA (serwer renderuje UI, stan trzymany po stronie serwera — mniej kodu JS).
- **Baza danych**: PostgreSQL przez Ecto.
- **Hosting**: Fly.io (twórcy Fly mają bardzo dobre wsparcie dla Phoenix/BEAM, w tym multi-region).

**Plusy**: technologicznie najbardziej "wow" w portfolio (rzadkość na rynku = wyróżnik), model aktorowy naturalnie pasuje do "wiele niezależnych sesji gry działających równolegle" (multi-tenancy z §5 założeń), Phoenix Channels to dosłownie rozwiązanie podręcznikowe dla buzzera.
**Minusy**: najstromsza krzywa nauki jeśli nie znasz Elixira/programowania funkcyjnego; mniejsza szansa, że rekruter "od razu" rozpozna stack (trzeba samemu opowiedzieć wartość); LiveView zmienia sposób myślenia o froncie (mniej klasycznego SPA).

---

## Rekomendacja

Jeśli priorytetem jest **najszybsza droga do działającej, dobrze zarchitekturyzowanej aplikacji z maksymalną szansą, że kod będzie czytelny "od razu" dla każdego rekrutera** → **Opcja A (TypeScript full-stack, NestJS + React)**.

Jeśli priorytetem jest **pokazanie, że znasz "poważny" enterprise'owy stack i dyscyplinę architektoniczną** → **Opcja B (.NET + SignalR)**.

Jeśli chcesz **maksymalnie wyróżnić się technologicznie i masz czas na naukę** → **Opcja D (Elixir/Phoenix)**.

## Do decyzji

Napisz, którą opcję wybierasz (albo hybrydę/inną kombinację) — na tej podstawie:
1. doprecyzuję diagram kontenerów C4 o konkretne technologie,
2. dodam diagram komponentów dla `API Application` i `Theme Rendering Engine`,
3. zacznę szkielet repo (struktura folderów, linter reguł "no magic numbers", CI).
