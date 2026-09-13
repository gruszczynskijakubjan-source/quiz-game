import { GUESS_THE_PICTURE_GAME_MODE_ID } from "@quiz-game/contracts";
import { registerGameModeView } from "../../game-mode-view-registry.js";
import { GuessThePicturePlayerView } from "./GuessThePicturePlayerView.js";
import { GuessThePictureHostView } from "./GuessThePictureHostView.js";

registerGameModeView({
  gameModeId: GUESS_THE_PICTURE_GAME_MODE_ID,
  PlayerView: GuessThePicturePlayerView,
  HostView: GuessThePictureHostView,
});
