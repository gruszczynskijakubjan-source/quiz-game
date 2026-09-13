# C4 — Level 3: Components — Web Client

Resolves gap #3 from [15-gap-audit-round-2.md](15-gap-audit-round-2.md) and the item [c4/README.md](c4/README.md) had flagged as pending since the first architecture pass. Breaks down the `Web Client` container from [c4/02-containers.md](c4/02-containers.md) — the piece carrying the "fireworks" requirement (rich animation, 30+ game-mode UIs, swappable themes) that the backend-focused docs so far haven't addressed.

## 1. Components

```mermaid
C4Component
    title QuizGame — Web Client — Components

    Container_Boundary(webClient, "Web Client") {
        Component(realtimeClient, "Realtime Client Adapter", "Socket.IO client wrapper", "Owns the WebSocket connection and the reconnect/rejoin handshake from docs/07-realtime-flow-and-resilience.md §3; translates raw socket events into typed GameEvent values from packages/contracts")

        Component(gameSessionStore, "Game Session Store", "Zustand store", "The single source of truth for live game state: current phase, buzzer queue, scores, connected players. Mutated only by events arriving through the Realtime Client Adapter — never written to directly by a component")

        Component(serverStateClient, "Server State Client", "TanStack Query + tRPC client", "Owns request/response data: quiz lists, theme catalog, session creation/join calls (docs/08-api-surface.md §1)")

        Component(gameModeViewRegistry, "Game Mode View Registry", "Map<GameModeId, GameModeView>", "The frontend mirror of the backend's Game Mode Registry (docs/04-game-modes-catalog.md §4) — maps a gameModeId to the React component that renders that mode's player/host UI")

        Component(themeProvider, "Theme Provider", "React context + CSS custom property injector", "Reads the active Theme (packages/contracts) and writes its tokens as CSS custom properties on the document root — the runtime half of the Theme Rendering Engine from docs/c4/02-containers.md")

        Component(themeEditor, "Theme Editor", "Form components bound to the theme schema", "The simplified, no-code theme authoring surface required by docs/00-assumptions.md §3.6 — every field maps 1:1 to a Theme token, never a free-text config box")

        Component(sharedUiKit, "Shared UI Kit", "Buttons, timers, score displays, buzzer button", "Theme-aware building blocks (consume CSS custom properties from Theme Provider, never hard-coded colors/fonts) shared across every Game Mode View so a new mode is mostly composition, not new low-level UI")
    }

    Container(apiGateway, "API Application")
    Container(realtimeChannel, "Realtime channel")

    Rel(realtimeClient, realtimeChannel, "Sends/receives events", "Socket.IO")
    Rel(realtimeClient, gameSessionStore, "Applies incoming GameEvents")
    Rel(serverStateClient, apiGateway, "tRPC calls")
    Rel(gameModeViewRegistry, gameSessionStore, "Reads current phase/mode to pick which view to render")
    Rel(gameModeViewRegistry, sharedUiKit, "Composes mode UI from")
    Rel(themeProvider, sharedUiKit, "Supplies CSS custom properties consumed by")
    Rel(themeEditor, serverStateClient, "Saves an authored Theme via theme.upload")
```

## 2. Why a Game Mode View Registry, mirroring the backend

[08-api-surface.md §4](08-api-surface.md#4-cross-cutting-rule) already established that the WebSocket event set stays closed and small regardless of catalog size — mode-specific data rides inside a generic `questionStateChanged` payload. The frontend needs the mirror-image rule for the same reason: **a new game mode must be addable by registering one new `GameModeView` component, never by editing a growing `switch` statement inside an existing one.**

```typescript
// apps/frontend/src/features/game/game-mode-view-registry.ts
export interface GameModeView {
  readonly gameModeId: GameModeId;
  readonly PlayerView: React.ComponentType<GameModeViewProps>;
  readonly HostView: React.ComponentType<GameModeViewProps>;
}

const registry = new Map<GameModeId, GameModeView>();

export function registerGameModeView(view: GameModeView): void {
  registry.set(view.gameModeId, view);
}

export function getGameModeView(gameModeId: GameModeId): GameModeView {
  const view = registry.get(gameModeId);
  if (view === undefined) {
    throw new UnregisteredGameModeViewError(gameModeId);
  }
  return view;
}
```

Every entry from the [game modes catalog](04-game-modes-catalog.md) registers itself once, at module load — additive by construction, the same Open/Closed property the backend's `Game Mode Strategy` already has (see [c4/03-components-game-engine.md](c4/03-components-game-engine.md)). A `PlayerView`/`HostView` pair is the *only* mode-specific frontend code; everything else in this diagram is shared.

## 3. Source layout convention

Resolves gap #9 from [15-gap-audit-round-2.md](15-gap-audit-round-2.md) — the previously-empty scaffold folders now have a stated purpose:

```
apps/frontend/src/
├── app/                  # App shell, routing, root providers (Theme Provider, Query client)
├── features/
│   ├── lobby/            # Join/create session screens — uses serverStateClient + gameSessionStore
│   ├── game/              # gameModeViewRegistry + one folder per mode, e.g. game/modes/classic-quiz/
│   │   └── modes/
│   │       ├── classic-quiz/
│   │       ├── guess-the-song/
│   │       ├── progressive-reveal/
│   │       └── ...        # one folder per docs/04-game-modes-catalog.md entry
│   └── creator/            # Quiz + Theme Editor screens
├── shared/
│   ├── ui/                # sharedUiKit components
│   ├── realtime/          # realtimeClient adapter
│   └── stores/            # gameSessionStore and any other cross-feature Zustand stores
└── theme/                 # themeProvider, default astra-signal theme package
```

**Feature folders, not layer folders at the top level** — `features/game/modes/*` groups everything one game mode needs (its view components, mode-specific hooks, mode-specific styling) in one place, so the catalog growing from 30 to 40 modes means adding folders, not touching a shared `components/` directory that every mode's PR would otherwise collide on. `shared/` holds only what's genuinely cross-cutting (§1's `Realtime Client Adapter`, `Shared UI Kit`, the session store) — the same discipline the backend already applies by keeping `Game Session Engine` components small and single-purpose ([c4/03-components-game-engine.md](c4/03-components-game-engine.md)).
