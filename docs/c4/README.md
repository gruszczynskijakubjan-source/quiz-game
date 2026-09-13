# Architecture documentation (C4)

1. [System context](01-context.md) — QuizGame and its surroundings (users, external systems).
2. [Containers](02-containers.md) — the deployable-unit breakdown (Web Client, API, Game Engine, realtime channel, database, theme engine), with concrete technology choices.
3. [Components — Game Session Engine](03-components-game-engine.md) — the core game-logic breakdown and the design patterns behind it.

Diagrams use [Mermaid C4](https://mermaid.js.org/syntax/c4.html) syntax — they render natively in GitHub's Markdown preview.

A dynamic diagram (the buzzer → ABCD question sequence) and a component-level view of `Theme Rendering Engine` and `API Application` are planned as the next iteration, once the theme-editor and creator flows are fleshed out in more detail.
