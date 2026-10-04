/**
 * Every style the Familiada set uses, in one place because the set is
 * one thing: the board, the strips above it and the podiums beside it
 * all have to sit on the same module grid and the same dot pitch, and
 * splitting them across components would mean keeping those numbers in
 * step by hand.
 *
 * The amber comes from the theme tokens, but only because familiada
 * swaps the whole page onto its own palette while it runs
 * (familiada-stage-theme.ts) — reading the tokens is what keeps the
 * board and the page's buttons from drifting apart, not an invitation
 * for some other theme to recolour the display being imitated.
 *
 * The panel black stays a local constant: it is the display's own
 * casing, deliberately darker than the page behind it.
 */
export const FAMILIADA_STAGE_STYLES = `
.fam-stage {
  --fam-amber: var(--theme-accent);
  --fam-panel: #0a0805;
  --fam-bezel: color-mix(in srgb, var(--theme-accent) 14%, transparent);
  /*
   * The dot pitch has to divide a glyph into enough dots to still be a
   * glyph. At 5px against this text size each character came out three
   * dots wide and read as damage rather than as a matrix.
   */
  --fam-dot: 3px;
  --fam-module-w: 2.2rem;
  --fam-module-h: 2.6rem;

  position: relative;
  display: grid;
  gap: 1.5rem;
  justify-items: center;
  padding: 1.5rem 1rem 2.5rem;
  isolation: isolate;
}

/* The lit walls of the set: cool on one side, warm on the other. */
.fam-walls {
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background:
    radial-gradient(ellipse 50% 70% at 2% 30%, rgba(48, 92, 210, 0.3), transparent 70%),
    radial-gradient(ellipse 50% 70% at 98% 30%, rgba(196, 42, 52, 0.28), transparent 70%),
    linear-gradient(to bottom, #0d1018, #07080c);
}

.fam-set {
  display: grid;
  gap: 0.9rem;
  justify-items: center;
  width: 100%;
}

/* --- Dot-matrix text ---------------------------------------------- */

/*
 * Ordinary text punched into dots by a repeating mask, rather than a
 * hand-authored bitmap font: this renders whatever a quiz author types,
 * diacritics included, and still reads as the board.
 */
.fam-dots {
  display: inline-block;
  color: var(--fam-amber);
  font-family: ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  white-space: nowrap;
  -webkit-mask-image: radial-gradient(circle at 50% 50%, #000 0 40%, transparent 43%);
  mask-image: radial-gradient(circle at 50% 50%, #000 0 40%, transparent 43%);
  -webkit-mask-size: var(--fam-dot) var(--fam-dot);
  mask-size: var(--fam-dot) var(--fam-dot);
}

/*
 * The glow has to sit on a parent: a filter on the same element is
 * applied before the mask, so it would bloom the solid glyph and the
 * dots would be punched out of the blur instead of casting it.
 */
.fam-glow {
  display: inline-block;
  filter: drop-shadow(0 0 4px color-mix(in srgb, var(--theme-accent) 50%, transparent));
}

/* --- Strips above the board --------------------------------------- */

.fam-strip {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: var(--fam-panel);
  border: 2px solid var(--fam-bezel);
  border-radius: 4px;
  box-shadow: inset 0 0 26px rgba(0, 0, 0, 0.85);
}

/* The turn notice sits under the question, quieter than it. */
.fam-strip--turn {
  max-width: min(100%, 60rem);
}

.fam-strip--turn .fam-dots {
  font-size: clamp(0.66rem, 1.7vw, 0.9rem);
  letter-spacing: 0.16em;
  white-space: normal;
  text-align: center;
  -webkit-mask-image: none;
  mask-image: none;
}

.fam-strip--prompt {
  max-width: min(100%, 60rem);
  overflow: hidden;
}

/*
 * The question is not on the real board — it is read out — so it has no
 * dot grid to honour, and punching a long sentence into dots at this
 * size made it unreadable. It stays plain amber on the same panel.
 */
.fam-strip--prompt .fam-dots {
  font-size: clamp(0.72rem, 2vw, 1.05rem);
  letter-spacing: 0.14em;
  white-space: normal;
  text-align: center;
  -webkit-mask-image: none;
  mask-image: none;
}

/*
 * The board and its two strike towers, which flank it on the set rather
 * than sitting over it. The middle column is minmax(0, 1fr) so the board
 * gives way as the viewport narrows instead of pushing a tower off the
 * side.
 */
.fam-board-row {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  justify-items: center;
  gap: clamp(0.35rem, 1.4vw, 1rem);
  /*
   * Wide enough for the board plus a tower each side and no wider. At
   * full width the 1fr column centred the board and left the towers
   * pinned to the edges of the screen, nowhere near it.
   */
  width: min(100%, 70rem);
}

.fam-strike-tower {
  display: grid;
  gap: 0.35rem;
  padding: 0.45rem;
  background: var(--fam-panel);
  border: 2px solid var(--fam-bezel);
  border-radius: 4px;
  box-shadow: inset 0 0 22px rgba(0, 0, 0, 0.85);
}

/* Too narrow to flank: the towers lie down above and below instead. */
@media (max-width: 640px) {
  .fam-board-row {
    grid-template-columns: minmax(0, 1fr);
  }

  .fam-strike-tower {
    grid-auto-flow: column;
  }
}

.fam-strike {
  display: grid;
  place-items: center;
  width: var(--fam-module-w);
  height: var(--fam-module-h);
  opacity: 0.16;
  transition: opacity 120ms ease-out;
}

.fam-strike--lit {
  opacity: 1;
}

.fam-strike .fam-dots {
  font-size: clamp(1.1rem, 3vw, 1.7rem);
  /* Tracking adds space after every glyph, including the last, which
     pushed a lone X off-centre in its lamp. */
  letter-spacing: 0;
}

/* A missed steal: one X the height of all three lamps together. */
.fam-strike--big {
  height: calc(var(--fam-module-h) * 3 + 0.7rem);
}

.fam-strike--big .fam-dots {
  font-size: clamp(3.4rem, 9vw, 5.6rem);
  line-height: 1;
}

@media (max-width: 640px) {
  .fam-strike--big {
    width: calc(var(--fam-module-w) * 3 + 0.7rem);
    height: var(--fam-module-h);
  }

  .fam-strike--big .fam-dots {
    font-size: clamp(1.6rem, 6vw, 2.4rem);
  }
}

/* --- The board ----------------------------------------------------- */

.fam-board {
  width: min(100%, 60rem);
  padding: clamp(0.4rem, 1.4vw, 0.9rem);
  background: #060504;
  border: 2px solid var(--fam-bezel);
  border-radius: 6px;
  box-shadow:
    0 0 0 6px #0b0a08,
    0 18px 50px rgba(0, 0, 0, 0.6);
}

/*
 * Two grids at once: the coarse one is the physical modules, the fine
 * one the unlit dots inside them. The photograph of the real board shows
 * both, and only the coarse one makes it read as hardware.
 */
.fam-board__grid {
  padding: 0.3rem 0.7rem;
  background-color: var(--fam-panel);
  background-image:
    linear-gradient(to right, color-mix(in srgb, var(--theme-accent) 5%, transparent) 1px, transparent 1px),
    linear-gradient(to bottom, color-mix(in srgb, var(--theme-accent) 5%, transparent) 1px, transparent 1px),
    radial-gradient(circle at 50% 50%, color-mix(in srgb, var(--theme-accent) 6%, transparent) 0 34%, transparent 37%);
  background-size:
    var(--fam-module-w) var(--fam-module-h),
    var(--fam-module-w) var(--fam-module-h),
    var(--fam-dot) var(--fam-dot);
  box-shadow: inset 0 0 40px rgba(0, 0, 0, 0.9);
}

.fam-row {
  position: relative;
  display: grid;
  grid-template-columns: 1.6em 1fr auto;
  align-items: center;
  gap: 0.7em;
  height: var(--fam-module-h);
  font-size: clamp(0.85rem, 2.4vw, 1.6rem);
}

.fam-row--total {
  margin-top: var(--fam-module-h);
}

.fam-answer {
  overflow: hidden;
}

.fam-answer--total .fam-dots {
  opacity: 0.85;
}

.fam-points {
  justify-self: end;
}

/* --- Revealing ----------------------------------------------------- */

/*
 * The board's modules flip, so an answer arrives as a hard
 * column-by-column wipe. steps() is the whole effect: the same keyframes
 * eased smoothly read as a slide transition rather than as hardware.
 */
@keyframes famFlipIn {
  from { clip-path: inset(0 100% 0 0); }
  to { clip-path: inset(0 0 0 0); }
}

@keyframes famRowLight {
  0% { opacity: 0; }
  14% { opacity: 0.3; }
  100% { opacity: 0; }
}

@keyframes famPointsLand {
  0%, 62% { opacity: 0; transform: translateY(-0.3em); }
  78% { opacity: 1; transform: translateY(0); }
  100% { opacity: 1; transform: translateY(0); }
}

.fam-row::after {
  content: "";
  position: absolute;
  inset: 0;
  background: var(--fam-amber);
  opacity: 0;
  pointer-events: none;
}

/*
 * A snap, not a reveal. The board throws a slot over in a moment; every
 * slower setting turned the wipe into something the room has to wait
 * out. The step count falls with the duration so each column still
 * occupies its own frame — at 120ms, six steps is 20ms each, about one
 * frame apiece, which is as fast as a stepped wipe can go and still be
 * stepped rather than a smear.
 */
.fam-row--flipping::after {
  animation: famRowLight 150ms ease-out both;
}

.fam-row--flipping .fam-answer .fam-dots {
  animation: famFlipIn 120ms steps(6) both;
}

.fam-row--flipping .fam-points {
  animation: famPointsLand 190ms ease-out both;
}

/* --- Podiums ------------------------------------------------------- */

.fam-podium-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.8rem;
}

.fam-podium {
  display: grid;
  justify-items: center;
  gap: 0.2rem;
  min-width: 7rem;
  padding: 0.5rem 1.1rem;
  background: var(--fam-panel);
  border: 2px solid var(--fam-bezel);
  border-radius: 4px;
  box-shadow: inset 0 0 22px rgba(0, 0, 0, 0.85);
}

.fam-podium__name {
  font-family: ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace;
  font-size: 0.7rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: color-mix(in srgb, var(--theme-accent) 45%, transparent);
}

.fam-podium__score .fam-dots {
  font-size: clamp(1.3rem, 3.4vw, 2rem);
}

/* --- Strikes ------------------------------------------------------- */

/* A strike is announced, not noted: it takes the screen for a moment. */
@keyframes famStrikeFlash {
  0% { opacity: 0; transform: scale(1.6); }
  9% { opacity: 1; transform: scale(1); }
  62% { opacity: 1; transform: scale(1); }
  100% { opacity: 0; transform: scale(1); }
}

.fam-strike-flash {
  position: fixed;
  inset: 0;
  z-index: 40;
  display: grid;
  place-items: center;
  pointer-events: none;
  background: radial-gradient(circle at 50% 50%, rgba(190, 26, 34, 0.32), transparent 62%);
  animation: famStrikeFlash 1100ms ease-out both;
}

.fam-strike-flash > span {
  font-size: clamp(8rem, 34vw, 22rem);
  font-weight: 800;
  line-height: 1;
  color: #e8232f;
  text-shadow: 0 0 40px rgba(232, 35, 47, 0.75);
}

.fam-controls {
  width: min(100%, 44rem);
}

@media (prefers-reduced-motion: reduce) {
  .fam-row--flipping::after,
  .fam-row--flipping .fam-answer .fam-dots,
  .fam-row--flipping .fam-points,
  .fam-strike-flash {
    animation-duration: 1ms;
  }
}
`;
