import { useGameSessionStore } from "../../shared/stores/game-session-store.js";
import { CreateOrJoinPanel } from "./CreateOrJoinPanel.js";
import { WaitingRoom } from "./WaitingRoom.js";

/**
 * Orchestrates the two lobby stages from docs/00-assumptions.md §3.2:
 * pick a name and either host or join (CreateOrJoinPanel), then wait in the
 * room until the moderator starts the game (WaitingRoom). Which stage shows
 * is driven entirely by whether a local identity exists in the store, so
 * switching to the Creator/Game nav tab and back never loses lobby state.
 */
export function LobbyScreen(): JSX.Element {
  const localIdentity = useGameSessionStore((state) => state.localIdentity);

  return localIdentity === null ? <CreateOrJoinPanel /> : <WaitingRoom />;
}
