# Backend/frontend split, and a comparison: Elixir/Phoenix vs TypeScript

> Historical note: this comparison informed the decision recorded in [03-libraries-and-tooling.md](03-libraries-and-tooling.md) to go with **Node.js + TypeScript** on both sides. It is kept here as the reasoning trail — the code samples below remain useful as a reference for how the same domain logic differs across runtimes.

## 1. Overall shape (stack-independent)

Per [C4 — level 2](c4/02-containers.md), `Web Client` and the other containers are **separate deployable units** from day one — not something to "extract later". In practice that means a monorepo with two independent apps:

```
quiz-game/
├── backend/     # API + Game Session Engine + realtime channel + database
├── frontend/    # SPA: lobby, game, creator, theme engine
└── contracts/   # shared types/schemas (DTOs, WebSocket event payloads)
```

`backend` exposes:
- **REST/HTTP** — "administrative" operations: creating a quiz, creating a session, joining a lobby.
- **WebSocket** — the realtime channel: buzz-ins, question state changes, score updates.

`frontend` knows no game rules at all — it only renders the state coming from the backend and sends user events (clicking "buzz in", an ABCD answer, moderator actions). This boundary is identical regardless of the chosen backend stack.

## 2. Example: handling a buzz-in during the "first to answer" phase

Reference point: `Question State Machine` + `Buzzer Queue` from [C4 — level 3](c4/03-components-game-engine.md). Scenario: a player presses "Buzz in"; the backend must **atomically** determine whether this is the first buzz, record it, and broadcast the new state to everyone (including the moderator) — in real time, with no polling.

### 2.1 Elixir / Phoenix

In Elixir a game session is a separate, long-lived **process** (a GenServer) — one process per active session/room. Buzz-ins are handled as messages sent to that process, so ordering is naturally serialized by the actor model (BEAM) — no manual locking required.

```elixir
# lib/quiz_game/game/session_server.ex
defmodule QuizGame.Game.SessionServer do
  use GenServer

  alias QuizGame.Game.BuzzerQueue

  # Every game session is its own process, identified by the session code.
  def start_link(session_code), do:
    GenServer.start_link(__MODULE__, session_code, name: via(session_code))

  defp via(session_code), do:
    {:via, Registry, {QuizGame.SessionRegistry, session_code}}

  @impl true
  def init(session_code) do
    {:ok, %{session_code: session_code, buzzer_queue: BuzzerQueue.empty()}}
  end

  # Called by PlayerChannel when a player presses "Buzz in".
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

**Key trait**: broadcasting to everyone subscribed to the `session:CODE` topic is a built-in part of Phoenix Channels — you don't need to bolt on a separate Pub/Sub layer (Phoenix uses one internally, but you never touch it directly). One BEAM process per session scales very well to "many concurrent game sessions" (assumptions §5) — one session crashing/hanging never affects another.

### 2.2 TypeScript (NestJS + Socket.IO)

Node.js has no natural per-session process isolation within a single server process — you must **explicitly** guarantee atomicity (simple here, since Node is single-threaded within its event loop, but state still has to be held and guarded yourself against async-I/O race conditions) and explicitly trigger the broadcast.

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
  // A single Gateway instance handles ALL sessions —
  // per-session isolation must be modeled explicitly (sessionCode -> GameSession map).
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

**Key trait**: session-isolation logic (`GameSessionRegistry`, Socket.IO's `roomName`) is **application code** you write and test yourself — the platform gives you none of it for free, unlike BEAM processes. That's more code, but also more explicit control and a lower barrier to entry if you already know the JS/TS ecosystem.

## 3. What actually differs

| Aspect | Elixir / Phoenix | TypeScript (NestJS + Socket.IO) |
|---|---|---|
| **Concurrency model** | One lightweight BEAM process per game session — isolation and fault tolerance "for free" from the platform | One Node.js process (event loop) handles every session — isolation is modeled in code (a session registry, per-session in-memory state) |
| **Realtime / broadcast** | Phoenix Channels + PubSub built into the framework, designed for exactly this scenario | Socket.IO (a library, not a framework) — rooms and socket lifecycle are managed by hand |
| **Horizontal scaling (multiple server instances)** | Native distributed PubSub (Phoenix.PubSub can span BEAM nodes) | Needs an external broker (e.g. a Redis adapter for Socket.IO) for broadcasts to work across instances |
| **Static typing / compile-time safety** | Dynamic typing (Elixir), Dialyzer optionally available for static analysis — weaker guarantees than TS | Static typing end to end, DTOs shared between backend and frontend (both TS) — stronger support for the "no magic/no implicitness" requirement |
| **Structure imposed by the framework** | Phoenix imposes contexts/schemas, but is less "boxed in" than Nest for DI | NestJS imposes modules + Dependency Injection almost like Angular — maps very cleanly onto the C4 layers |
| **Learning curve (if you don't know the language)** | Steep — functional programming, the actor model, different debugging habits | Gentle if you already know JS/TS — most concepts (classes, DI, async/await) are familiar |
| **Portfolio impression** | Rarity is a differentiator, but you have to sell the choice yourself | Instantly recognizable, lower risk a recruiter skips it for unfamiliarity |
| **One language across the whole stack** | No — the frontend is still TS/JS (React), so two languages in the repo either way | Yes — the same language and the same DTO types in `backend/` and `frontend/`, shared through `contracts/` |
| **Fit for "many concurrent sessions" (multi-tenancy)** | Natural — this is exactly what BEAM was built for (Ericsson's telecom switching systems) | Achievable, but requires deliberately designing a session registry and careful state cleanup after a game ends |

## 4. Practical takeaway

Both options satisfy the "backend and frontend are separate" requirement — the difference is **where the burden of session isolation and realtime sits**: in Elixir you get most of it from the platform (less infrastructure code, but a new paradigm to learn); in TypeScript you write it yourself (more explicit code, but one familiar language and one set of types across the whole stack, plus a much easier onboarding path for anyone who might join the project later).

The project ultimately chose the TypeScript path — see [03-libraries-and-tooling.md](03-libraries-and-tooling.md).
