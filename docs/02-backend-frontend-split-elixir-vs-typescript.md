# Rozbicie na backend + frontend oraz porównanie: Elixir/Phoenix vs TypeScript

## 1. Ogólny kształt (niezależny od stosu)

Zgodnie z [C4 — poziom 2](c4/02-containers.md), `Web Client` i pozostałe kontenery są **oddzielnymi jednostkami wdrażalnymi** od początku — nie jako coś, co "wydzielimy później". Praktycznie oznacza to monorepo z dwoma niezależnymi aplikacjami:

```
quiz-game/
├── backend/     # API + Game Session Engine + kanał realtime + baza
├── frontend/    # SPA: lobby, gra, kreator, silnik motywów
└── contracts/   # współdzielone typy/schematy zdarzeń (DTO, WebSocket payloady)
```

`backend` wystawia:
- **REST/HTTP** — operacje "administracyjne": tworzenie quizu, tworzenie sesji, dołączanie do lobby.
- **WebSocket** — kanał czasu rzeczywistego: zgłoszenia (buzz), zmiany stanu pytania, aktualizacje wyniku.

`frontend` nie zna żadnych reguł gry — tylko renderuje stan przychodzący z backendu i wysyła zdarzenia użytkownika (klik "zgłoś się", odpowiedź ABCD, akcje moderatora). Ta granica jest identyczna niezależnie od wybranego stosu backendu.

## 2. Przykład: obsługa zgłoszenia (buzz) w fazie "kto pierwszy"

Punkt odniesienia: `Question State Machine` + `Buzzer Queue` z [C4 — poziom 3](c4/03-components-game-engine.md). Scenariusz: gracz naciska "Zgłoś się", backend musi **atomowo** ustalić, czy to pierwsze zgłoszenie, zapisać je i rozgłosić nowy stan do wszystkich (w tym moderatora) — w czasie rzeczywistym, bez pollingu.

### 2.1 Elixir / Phoenix

W Elixir sesja gry to osobny, długo żyjący **proces** (GenServer) — jeden proces = jedna aktywna sesja/pokój. Zgłoszenia obsługuje się jako komunikaty do tego procesu, więc kolejność jest naturalnie serializowana przez model aktorowy (BEAM) — nie trzeba ręcznie blokować/lockować.

```elixir
# lib/quiz_game/game/session_server.ex
defmodule QuizGame.Game.SessionServer do
  use GenServer

  alias QuizGame.Game.BuzzerQueue

  # Każda sesja gry to osobny proces, identyfikowany kodem sesji.
  def start_link(session_code), do:
    GenServer.start_link(__MODULE__, session_code, name: via(session_code))

  defp via(session_code), do:
    {:via, Registry, {QuizGame.SessionRegistry, session_code}}

  @impl true
  def init(session_code) do
    {:ok, %{session_code: session_code, buzzer_queue: BuzzerQueue.empty()}}
  end

  # Wywoływane przez PlayerChannel, gdy gracz naciśnie "Zgłoś się".
  @impl true
  def handle_call({:register_buzz, player_id, received_at}, _from, state) do
    case BuzzerQueue.register(state.buzzer_queue, player_id, received_at) do
      {:accepted, updated_queue, rank} ->
        new_state = %{state | buzzer_queue: updated_queue}
        broadcast_buzzer_update(state.session_code, updated_queue)
        {:reply, {:ok, rank}, new_state}

      {:already_registered, _queue} ->
        {:reply, {:error, :already_registered}, state}
    end
  end

  defp broadcast_buzzer_update(session_code, buzzer_queue) do
    QuizGameWeb.Endpoint.broadcast(
      "session:#{session_code}",
      "buzzer_queue_updated",
      BuzzerQueue.to_payload(buzzer_queue)
    )
  end
end
```

```elixir
# lib/quiz_game_web/channels/player_channel.ex
defmodule QuizGameWeb.PlayerChannel do
  use QuizGameWeb, :channel

  alias QuizGame.Game.SessionServer

  def handle_in("buzz", _payload, socket) do
    session_code = socket.assigns.session_code
    player_id = socket.assigns.player_id

    case SessionServer.register_buzz(session_code, player_id, System.monotonic_time()) do
      {:ok, rank} -> {:reply, {:ok, %{rank: rank}}, socket}
      {:error, reason} -> {:reply, {:error, %{reason: reason}}, socket}
    end
  end
end
```

**Kluczowa cecha**: `broadcast/3` do wszystkich uczestników tematu `session:CODE` jest wbudowaną częścią Phoenix Channels — nie trzeba dokładać osobnej infrastruktury Pub/Sub (choć pod spodem Phoenix i tak jej używa). Jeden proces BEAM na sesję świetnie skaluje się do "wielu równoległych sesji gry" z §5 założeń — awaria/zawieszenie jednej sesji nie rusza innych.

### 2.2 TypeScript (NestJS + Socket.IO)

W Node.js nie ma naturalnej izolacji procesów per sesja w jednym procesie serwera — trzeba **jawnie** zapewnić atomowość (tu: prostą, bo Node jest jednowątkowy w obrębie event loopa, ale stan trzeba samemu trzymać i chronić przed race condition przy async I/O) i jawnie wywołać broadcast.

```typescript
// backend/src/game/buzzer-queue.ts
export class BuzzerQueue {
  private readonly registeredPlayerIds = new Set<PlayerId>();
  private readonly entriesInArrivalOrder: BuzzerEntry[] = [];

  public register(playerId: PlayerId, receivedAt: HighResolutionTimestamp): BuzzerRegistrationResult {
    if (this.registeredPlayerIds.has(playerId)) {
      return BuzzerRegistrationResult.alreadyRegistered();
    }

    this.registeredPlayerIds.add(playerId);
    const rank = this.entriesInArrivalOrder.length + 1;
    this.entriesInArrivalOrder.push({ playerId, receivedAt, rank });

    return BuzzerRegistrationResult.accepted(rank);
  }

  public toSnapshot(): ReadonlyArray<BuzzerEntry> {
    return this.entriesInArrivalOrder;
  }
}
```

```typescript
// backend/src/game/session.gateway.ts
@WebSocketGateway({ namespace: "/sessions" })
export class SessionGateway {
  // Jedna instancja Gatewaya obsługuje WSZYSTKIE sesje —
  // izolację per-sesja trzeba modelować jawnie (mapa sessionCode -> GameSession).
  constructor(private readonly sessionRegistry: GameSessionRegistry) {}

  @SubscribeMessage("buzz")
  public handleBuzz(
    @ConnectedSocket() socket: AuthenticatedPlayerSocket,
    @MessageBody() _payload: unknown,
  ): WsResponse<BuzzRegisteredResponse> {
    const session = this.sessionRegistry.getByCode(socket.data.sessionCode);
    const result = session.buzzerQueue.register(socket.data.playerId, performance.now());

    if (result.isAlreadyRegistered) {
      throw new WsException("PLAYER_ALREADY_REGISTERED");
    }

    this.broadcastBuzzerUpdate(session);
    return { event: "buzzAccepted", data: { rank: result.rank } };
  }

  private broadcastBuzzerUpdate(session: GameSession): void {
    this.server
      .to(session.roomName)
      .emit("buzzerQueueUpdated", session.buzzerQueue.toSnapshot());
  }
}
```

**Kluczowa cecha**: logika izolacji sesji (`GameSessionRegistry`, `roomName` w Socket.IO) jest **kodem aplikacji**, który sami piszemy i testujemy — nic nie daje jej "za darmo" z platformy, w przeciwieństwie do procesów BEAM. To więcej kodu, ale też więcej jawnej kontroli i mniejszy próg wejścia, jeśli znasz już ekosystem JS/TS.

## 3. Co się realnie różni

| Aspekt | Elixir / Phoenix | TypeScript (NestJS + Socket.IO) |
|---|---|---|
| **Model współbieżności** | Jeden lekki proces BEAM na sesję gry — izolacja i odporność na awarie "za darmo" z platformy | Jeden proces Node.js (event loop) obsługuje wszystkie sesje — izolację modeluje się w kodzie (rejestr sesji, per-sesja stan w pamięci) |
| **Realtime / broadcast** | Phoenix Channels + PubSub wbudowane we framework, projektowane dokładnie pod ten scenariusz | Socket.IO (biblioteka, nie framework) — trzeba samemu zarządzać pokojami (rooms) i cyklem życia gniazd |
| **Skalowanie poziome (wiele instancji serwera)** | Natywny, rozproszony PubSub (Phoenix.PubSub potrafi działać między node'ami BEAM) | Wymaga zewnętrznego brokera (np. Redis adapter dla Socket.IO), żeby broadcast działał między instancjami |
| **Typowanie / bezpieczeństwo kompilacji** | Dynamiczne typowanie (Elixir), opcjonalnie Dialyzer dla analizy statycznej — słabsze gwarancje niż TS | Statyczne typowanie end-to-end, współdzielone DTO między backendem a frontendem (oba w TS) — mocniejsze wsparcie dla wymogu "brak magic/niejawności" |
| **Struktura narzucana przez framework** | Phoenix narzuca kontekst/schemat, ale mniej "pudełkowy" niż Nest pod kątem DI | NestJS narzuca moduły + Dependency Injection niemal jak Angular — bardzo czytelna mapa na warstwy z C4 |
| **Krzywa nauki (jeśli nie znasz języka)** | Stroma — programowanie funkcyjne, model aktorowy, inne nawyki debugowania | Łagodna, jeśli już znasz JS/TS — większość konceptów (klasy, DI, async/await) jest znajoma |
| **Wrażenie w portfolio** | Rzadkość = wyróżnik, ale trzeba samemu "sprzedać" wartość wyboru | Rozpoznawalny od razu, mniejsze ryzyko, że rekruter pominie z powodu nieznajomości stosu |
| **Jeden język na cały stack** | Nie — frontend i tak w TS/JS (React), więc dwa języki w repo | Tak — ten sam język i te same typy DTO w `backend/` i `frontend/`, dzielone przez `contracts/` |
| **Dopasowanie do "wiele równoległych sesji" (multi-tenancy)** | Naturalne — to właśnie do tego BEAM został zaprojektowany (system telekomunikacyjny Ericssona) | Osiągalne, ale wymaga świadomego zaprojektowania rejestru sesji i porządnego sprzątania stanu po zakończeniu gry |

## 4. Wniosek praktyczny

Obie opcje spełniają wymóg "backend + frontend rozdzielone" — różnica jest w tym, **gdzie leży ciężar odpowiedzialności za izolację sesji i realtime**: w Elixirze dostajesz to w dużej mierze z platformy (mniej kodu infrastrukturalnego, ale nowy paradygmat do nauki), w TypeScripcie piszesz to sam (więcej jawnego kodu, ale spójny, znany język i typy na całej długości stosu, plus prostszy onboarding jeśli ktokolwiek inny miałby kiedyś dołączyć do projektu).
