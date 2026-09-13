import { useState } from "react";
import { motion } from "framer-motion";
import { useGameSessionStore, type Team } from "../../shared/stores/game-session-store.js";
import { PrimaryButton } from "../../shared/ui/PrimaryButton.js";

const JOIN_CODE_LENGTH = 4;
const JOIN_CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function generateJoinCode(): string {
  let code = "";
  for (let index = 0; index < JOIN_CODE_LENGTH; index += 1) {
    code += JOIN_CODE_ALPHABET[Math.floor(Math.random() * JOIN_CODE_ALPHABET.length)];
  }
  return code;
}

/**
 * Local-only stand-in for docs/08-api-surface.md's `session.create` /
 * `session.join` tRPC procedures. Exercises the same Game Session Store
 * shape a real backend response would populate, so swapping this for an
 * actual tRPC call later touches only this screen, not the store or any
 * downstream game-mode view.
 */
export function LobbyScreen({ onEnterGame }: { readonly onEnterGame: () => void }): JSX.Element {
  const [displayName, setDisplayName] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const joinSession = useGameSessionStore((state) => state.joinSession);

  function handleCreateSession(): void {
    const trimmedName = displayName.trim();

    if (trimmedName.length === 0) {
      setValidationError("Enter your name first.");
      return;
    }

    setValidationError(null);

    const teams: ReadonlyArray<Team> = [
      { teamId: "team-owls", teamName: "Owls" },
      { teamId: "team-foxes", teamName: "Foxes" },
    ];

    joinSession(
      generateJoinCode(),
      { playerId: crypto.randomUUID(), displayName: trimmedName, teamId: teams[0].teamId },
      teams,
    );
    onEnterGame();
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="surface"
      style={{ maxWidth: "24rem", margin: "4rem auto", padding: "2rem", display: "grid", gap: "1rem" }}
    >
      <h1 className="text-display" style={{ fontSize: "1.5rem", margin: 0 }}>
        QuizGame
      </h1>
      <p className="text-muted" style={{ margin: 0, fontSize: "0.9rem" }}>
        Enter a name and start a session in this room.
      </p>

      <label htmlFor="displayName" className="text-mono" style={{ fontSize: "0.75rem" }}>
        Your name
      </label>
      <input
        id="displayName"
        value={displayName}
        onChange={(event) => {
          setDisplayName(event.target.value);
          if (validationError !== null) {
            setValidationError(null);
          }
        }}
        placeholder="Marta"
        style={{
          padding: "0.6rem 0.8rem",
          borderRadius: "8px",
          border: "1px solid var(--theme-ink-muted)",
          background: "transparent",
          color: "var(--theme-ink)",
        }}
      />
      {validationError !== null && (
        <p style={{ color: "#e2504f", fontSize: "0.8rem", margin: 0 }}>{validationError}</p>
      )}

      <PrimaryButton onClick={handleCreateSession}>Start session</PrimaryButton>
    </motion.div>
  );
}
