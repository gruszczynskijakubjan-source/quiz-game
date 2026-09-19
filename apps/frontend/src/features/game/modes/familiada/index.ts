import { FAMILIADA_GAME_MODE_ID } from "@quiz-game/contracts";
import { registerGameModeView } from "../../game-mode-view-registry.js";
import { FamiliadaPlayerView } from "./FamiliadaPlayerView.js";
import { FamiliadaHostView } from "./FamiliadaHostView.js";

registerGameModeView({
  gameModeId: FAMILIADA_GAME_MODE_ID,
  PlayerView: FamiliadaPlayerView,
  HostView: FamiliadaHostView,
});
