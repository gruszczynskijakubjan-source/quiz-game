import {
  CLASSIC_QUIZ_GAME_MODE_ID,
  GUESS_THE_MUSIC_GAME_MODE_ID,
  GUESS_THE_PICTURE_GAME_MODE_ID,
} from "@quiz-game/contracts";
import { useGameSessionStore } from "../stores/game-session-store.js";
import { useRealtimeSocket } from "../realtime/realtime-socket-context.js";
import { switchRound } from "../realtime/realtime-client.js";
import { useTranslation, type TFunction } from "../../i18n/i18n-context.js";
import { PressFlourish, usePressFlourish } from "./PressFlourish.js";

const MIN_ROUNDS_TO_SHOW_SWITCHER = 2;

/**
 * Lets the moderator jump the whole session to a different round of the
 * uploaded quiz mid-game — moderator.switchRound (docs/00-assumptions.md
 * §3.7) preserves the roster and every score already earned, since neither
 * is round-scoped. Only rendered for a moderator whose uploaded quiz has
 * more than one round; a demo-round session or a player never sees it.
 */
export function RoundSwitcher(): JSX.Element | null {
  const customQuiz = useGameSessionStore((state) => state.customQuiz);
  const currentRoundIndex = useGameSessionStore((state) => state.currentRoundIndex);
  const socket = useRealtimeSocket();
  const { t } = useTranslation();

  if (
    customQuiz === null ||
    customQuiz.rounds.length < MIN_ROUNDS_TO_SHOW_SWITCHER ||
    socket === null
  ) {
    return null;
  }

  return (
    <div
      className="text-mono"
      style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", fontSize: "0.75rem" }}
    >
      {customQuiz.rounds.map((round, index) => (
        <RoundButton
          key={round.id}
          label={`${t("roundSwitcher.round")} ${index + 1} · ${modeLabel(round.gameModeId, t)}`}
          isActive={index === currentRoundIndex}
          onClick={() => void switchRound(socket, { roundIndex: index })}
        />
      ))}
    </div>
  );
}

function modeLabel(gameModeId: string, t: TFunction): string {
  switch (gameModeId) {
    case CLASSIC_QUIZ_GAME_MODE_ID:
      return t("creator.roundModeClassicQuiz");
    case GUESS_THE_PICTURE_GAME_MODE_ID:
      return t("creator.roundModeGuessThePicture");
    case GUESS_THE_MUSIC_GAME_MODE_ID:
      return t("creator.roundModeGuessTheMusic");
    default:
      return gameModeId;
  }
}

function RoundButton({
  label,
  isActive,
  onClick,
}: {
  readonly label: string;
  readonly isActive: boolean;
  readonly onClick: () => void;
}): JSX.Element {
  const { isActive: isFlourishing, trigger } = usePressFlourish();

  function handleClick(): void {
    trigger();
    onClick();
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isActive}
      style={{
        position: "relative",
        overflow: "hidden",
        padding: "0.35rem 0.7rem",
        borderRadius: "999px",
        border: `1px solid ${isActive ? "var(--theme-accent)" : "var(--theme-ink-muted)"}`,
        background: isActive ? "var(--theme-surface)" : "transparent",
        color: isActive ? "var(--theme-ink)" : "var(--theme-ink-muted)",
        cursor: isActive ? "default" : "pointer",
      }}
    >
      {label}
      <PressFlourish active={isFlourishing} />
    </button>
  );
}
