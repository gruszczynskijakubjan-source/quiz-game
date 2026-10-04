import { GUESS_THE_MUSIC_GAME_MODE_ID } from "@quiz-game/contracts";
import { registerGameModeView } from "../../game-mode-view-registry.js";
import { GuessTheMusicPlayerView } from "./GuessTheMusicPlayerView.js";
import { GuessTheMusicHostView } from "./GuessTheMusicHostView.js";

registerGameModeView({
  gameModeId: GUESS_THE_MUSIC_GAME_MODE_ID,
  PlayerView: GuessTheMusicPlayerView,
  HostView: GuessTheMusicHostView,
});
