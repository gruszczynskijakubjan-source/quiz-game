/** The tile's layout in its 100×100 drawing space. */
const TILE = {
  size: 100,
  squares: 4,
  inset: 4,
  radius: 14,
  border: 5,
  badgeRadius: 22,
  badgeBorder: 5,
} as const;

const SQUARE = (TILE.size - TILE.inset - TILE.inset) / TILE.squares;
/** Squares alternate dark and light. */
const COLOURS_IN_PATTERN = 2;
const CENTER = (TILE.size * COLOURS_IN_PATTERN) / TILE.squares;

/**
 * Toon City's right-answer moment: a black-and-white checkerboard tile,
 * the channel-ident motif, with a yellow tick badge in the middle. The
 * flip itself is the "checkerFlip" animation preset.
 */
export function CheckerTile(): JSX.Element {
  const squares: JSX.Element[] = [];
  for (let row = 0; row < TILE.squares; row += 1) {
    for (let column = 0; column < TILE.squares; column += 1) {
      squares.push(
        <rect
          key={`${row}-${column}`}
          x={TILE.inset + column * SQUARE}
          y={TILE.inset + row * SQUARE}
          width={SQUARE}
          height={SQUARE}
          fill={(row + column) % COLOURS_IN_PATTERN === 0 ? "#111111" : "#ffffff"}
        />,
      );
    }
  }

  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true">
      <defs>
        <clipPath id="checker-tile-clip">
          <rect
            x={TILE.inset}
            y={TILE.inset}
            width={TILE.size - TILE.inset - TILE.inset}
            height={TILE.size - TILE.inset - TILE.inset}
            rx={TILE.radius}
          />
        </clipPath>
      </defs>
      <g clipPath="url(#checker-tile-clip)">{squares}</g>
      <rect
        x={TILE.inset}
        y={TILE.inset}
        width={TILE.size - TILE.inset - TILE.inset}
        height={TILE.size - TILE.inset - TILE.inset}
        rx={TILE.radius}
        fill="none"
        stroke="#111111"
        strokeWidth={TILE.border}
      />
      <circle
        cx={CENTER}
        cy={CENTER}
        r={TILE.badgeRadius}
        fill="#ffc20e"
        stroke="#111111"
        strokeWidth={TILE.badgeBorder}
      />
      <path
        d="M39 51 L47 59 L62 42"
        fill="none"
        stroke="#111111"
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
