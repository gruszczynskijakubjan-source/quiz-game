import { useEffect, useState } from "react";
import type { Socket } from "socket.io-client";
import { astraSignalTheme } from "@quiz-game/contracts";
import { ThemeProvider } from "../theme/theme-provider.js";
import { RealtimeSocketProvider } from "../shared/realtime/realtime-socket-context.js";
import { connectRealtimeClient } from "../shared/realtime/realtime-client.js";
import { useGameSessionStore } from "../shared/stores/game-session-store.js";
import { AudioProvider } from "../shared/audio/audio-context.js";
import { BuzzSoundEffect } from "../shared/audio/BuzzSoundEffect.js";
import { LobbyScreen } from "../features/lobby/LobbyScreen.js";
import { GameScreen } from "../features/game/GameScreen.js";
import { QuizCreatorScreen } from "../features/creator/QuizCreatorScreen.js";
import "../theme/theme-tokens.css";

type Screen = "lobby" | "game" | "creator";

const BACKEND_URL = import.meta.env["VITE_BACKEND_URL"] ?? "http://localhost:3000";
const DISABLED_NAV_LINK_OPACITY = 0.4;

/**
 * The socket connects once, for the whole app session, because the lobby
 * (docs/00-assumptions.md §3.2) needs it before any game screen is shown —
 * createSession/joinSession are themselves socket calls (docs/08-api-surface.md §2).
 */
export function App(): JSX.Element {
  const [screen, setScreen] = useState<Screen>("lobby");
  const [socket, setSocket] = useState<Socket | null>(null);
  const sessionStatus = useGameSessionStore((state) => state.sessionStatus);
  const localIdentity = useGameSessionStore((state) => state.localIdentity);

  useEffect(() => {
    const connectedSocket = connectRealtimeClient(BACKEND_URL);
    setSocket(connectedSocket);

    return () => {
      connectedSocket.disconnect();
    };
  }, []);

  useEffect(() => {
    if (sessionStatus === "active" && localIdentity !== null) {
      setScreen("game");
    }
  }, [sessionStatus, localIdentity]);

  return (
    <ThemeProvider theme={astraSignalTheme}>
      <AudioProvider sounds={astraSignalTheme.sounds}>
        <RealtimeSocketProvider socket={socket}>
          <BuzzSoundEffect />
          <nav
            style={{
              display: "flex",
              justifyContent: "center",
              gap: "1rem",
              padding: "1rem",
              borderBottom: "1px solid var(--theme-ink-muted)",
            }}
          >
            <NavLink label="Lobby" active={screen === "lobby"} onClick={() => setScreen("lobby")} />
            <NavLink
              label="Game"
              active={screen === "game"}
              onClick={() => setScreen("game")}
              disabled={localIdentity === null}
            />
            <NavLink
              label="Creator"
              active={screen === "creator"}
              onClick={() => setScreen("creator")}
            />
          </nav>

          {screen === "lobby" && <LobbyScreen />}
          {screen === "game" && <GameScreen />}
          {screen === "creator" && <QuizCreatorScreen />}
        </RealtimeSocketProvider>
      </AudioProvider>
    </ThemeProvider>
  );
}

function NavLink({
  label,
  active,
  disabled = false,
  onClick,
}: {
  readonly label: string;
  readonly active: boolean;
  readonly disabled?: boolean;
  readonly onClick: () => void;
}): JSX.Element {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="text-mono"
      style={{
        background: "none",
        border: "none",
        padding: 0,
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? DISABLED_NAV_LINK_OPACITY : 1,
      }}
    >
      <span
        style={{
          padding: "0.2rem 0.6rem",
          borderRadius: "999px",
          background: active ? "var(--theme-accent)" : "transparent",
          color: active ? "var(--theme-accent-ink)" : "var(--theme-ink-muted)",
        }}
      >
        {label}
      </span>
    </button>
  );
}
