import { AnimatePresence, motion } from "framer-motion";
import type { BuzzerEntry } from "@quiz-game/contracts";

const FIRST_ARRIVAL_RANK = 1;
const FONT_WEIGHT_BOLD = 700;
const FONT_WEIGHT_REGULAR = 400;

export function BuzzerQueueList({
  entries,
}: {
  readonly entries: ReadonlyArray<BuzzerEntry>;
}): JSX.Element {
  return (
    <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: "0.5rem" }}>
      <AnimatePresence initial={false}>
        {entries.map((entry) => {
          const isFirst = entry.arrivalRank === FIRST_ARRIVAL_RANK;

          return (
            <motion.li
              key={entry.playerId}
              layout
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "0.6rem 0.9rem",
                borderRadius: "8px",
                border: `1px solid ${isFirst ? "var(--theme-accent)" : "var(--theme-ink-muted)"}`,
                background: isFirst ? "var(--theme-surface)" : "transparent",
              }}
            >
              <span className="text-mono" style={{ fontSize: "0.75rem", opacity: 0.7 }}>
                {entry.arrivalRank}
              </span>
              <span
                style={{
                  flex: 1,
                  marginLeft: "0.75rem",
                  fontWeight: isFirst ? FONT_WEIGHT_BOLD : FONT_WEIGHT_REGULAR,
                }}
              >
                {entry.playerDisplayName}
              </span>
              {isFirst && (
                <span
                  className="text-mono"
                  style={{
                    fontSize: "0.65rem",
                    background: "var(--theme-accent)",
                    color: "var(--theme-accent-ink)",
                    padding: "0.15rem 0.5rem",
                    borderRadius: "999px",
                  }}
                >
                  first
                </span>
              )}
            </motion.li>
          );
        })}
      </AnimatePresence>
    </ul>
  );
}
