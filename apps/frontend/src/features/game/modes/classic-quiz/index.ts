import { CLASSIC_QUIZ_GAME_MODE_ID } from "@quiz-game/contracts";
import { registerGameModeView } from "../../game-mode-view-registry.js";
import { ClassicQuizPlayerView } from "./ClassicQuizPlayerView.js";
import { ClassicQuizHostView } from "./ClassicQuizHostView.js";

registerGameModeView({
  gameModeId: CLASSIC_QUIZ_GAME_MODE_ID,
  PlayerView: ClassicQuizPlayerView,
  HostView: ClassicQuizHostView,
});
