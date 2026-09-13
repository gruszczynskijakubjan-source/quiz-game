import { useEffect, useState } from "react";
import type { Socket } from "socket.io-client";
import { astraSignalTheme } from "@quiz-game/contracts";
import { ThemeProvider } from "../theme/theme-provider.js";
import { RealtimeSocketProvider } from "../shared/realtime/realtime-socket-context.js";
import { connectRealtimeClient } from "../shared/realtime/realtime-client.js";
import { LobbyScreen } from "../features/lobby/LobbyScreen.js";
import { GameScreen } from "../features/game/GameScreen.js";
import { QuizCreatorScreen } from "../features/creator/QuizCreatorScreen.js";
import "../theme/theme-tokens.css";

type Screen = "lobby" | "game" | "creator";

const BACKEND_URL = import.meta.env["VITE_BACKEND_URL"] ?? "http://localhost:3000";

export function App(): JSX.Element {
  const [screen, setScreen] = useState<Screen>("lobby");
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    if (screen !== "game") {
      return;
    }

    const connectedSocket = connectRealtimeClient(BACKEND_URL);
    setSocket(connectedSocket);

    return () => {
      connectedSocket.disconnect();
      setSocket(null);
    };
  }, [screen]);

  return (
    <ThemeProvider theme={astraSignalTheme}>
      <nav style={{ display: "flex", justifyContent: "center", gap: "1rem", padding: "1rem", borderBottom: "1px solid var(--theme-ink-muted)" }}>
        <NavLink label="Lobby" active={screen === "lobby"} onClick={() => setScreen("lobby")} />
        <NavLink label="Game" active={screen === "game"} onClick={() => setScreen("game")} />
        <NavLink label="Creator" active={screen === "creator"} onClick={() => setScreen("creator")} />
      </nav>

      {screen === "lobby" && <LobbyScreen onEnterGame={() => setScreen("game")} />}
      {screen === "game" && (
        <RealtimeSocketProvider socket={socket}>
          <GameScreen />
        </RealtimeSocketProvider>
      )}
      {screen === "creator" && <QuizCreatorScreen />}
    </ThemeProvider>
  );
}

function NavLink({
  label,
  active,
  onClick,
}: {
  readonly label: string;
  readonly active: boolean;
  readonly onClick: () => void;
}): JSX.Element {
  return (
    <button
      type="button"
      onClick={onClick}
      className="text-mono"
      style={{
        background: "none",
        border: "none",
        padding: 0,
        cursor: "pointer",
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
