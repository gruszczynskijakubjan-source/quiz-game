import { useEffect, useRef, useState } from "react";
import { useTranslation } from "../../../../i18n/i18n-context.js";
import { useAudioPlayer } from "../../../../shared/audio/audio-context.js";
import type { FamiliadaQuestion } from "../../../../shared/stores/game-session-store.js";

/**
 * The Familiada board itself, as the show's electromechanical display:
 * a dark panel of modules carrying amber dot-matrix text, one row per
 * answer slot, with the running total on the bottom row.
 *
 * The dots are a `mask-image` of a repeating radial gradient laid over
 * ordinary text rather than a hand-authored 5x7 font. A real font would
 * be thousands of lines of glyph data and would still have to be
 * extended for every Polish diacritic a quiz author types; masking
 * ordinary text renders anything the author writes, in any language, and
 * reads as the same display.
 *
 * Revealing is the point of this component. On the show a slot does not
 * fade in — the board's modules flip, so the answer arrives as a hard
 * column-by-column wipe with the panel lighting up behind it, and the
 * score lands after the word. That is why the wipe is stepped rather
 * than smooth: `steps()` is what makes it read as flipping modules
 * instead of as a slide transition.
 *
 * Styles live in FamiliadaStage, which is the only place this is used.
 */

export function FamiliadaBoard({
  question,
}: {
  readonly question: FamiliadaQuestion;
}): JSX.Element {
  const { t } = useTranslation();
  const freshIndices = useFreshlyRevealed(question);
  const revealedByIndex = new Map(question.revealedAnswers.map((slot) => [slot.index, slot]));
  const total = question.revealedAnswers.reduce((sum, slot) => sum + slot.points, 0);

  return (
    <div className="fam-board">
      <div className="fam-board__grid">
        {Array.from({ length: question.answerCount }, (_unused, index) => {
          const revealed = revealedByIndex.get(index);
          const isFresh = freshIndices.has(index);

          return (
            <div key={index} className={`fam-row${isFresh ? " fam-row--flipping" : ""}`}>
              <span className="fam-glow fam-rank">
                <span className="fam-dots">{index + 1}</span>
              </span>

              <span className="fam-glow fam-answer">
                <span className="fam-dots">{revealed?.text ?? ""}</span>
              </span>

              <span className="fam-glow fam-points">
                <span className="fam-dots">{revealed === undefined ? "" : revealed.points}</span>
              </span>
            </div>
          );
        })}

        <div className="fam-row fam-row--total">
          <span className="fam-glow fam-rank">
            <span className="fam-dots" />
          </span>
          <span className="fam-glow fam-answer fam-answer--total">
            <span className="fam-dots">{t("familiada.sum")}</span>
          </span>
          <span className="fam-glow fam-points">
            <span className="fam-dots">{total === 0 ? "" : total}</span>
          </span>
        </div>
      </div>
    </div>
  );
}

/**
 * Which slots were revealed since the last render, so only those flip.
 *
 * Mounting the text when a slot is revealed would animate it too, but it
 * would also animate every already-revealed slot for anyone joining or
 * reconnecting mid-question — the whole board flipping at once for
 * someone who missed all of it. Comparing against what was on the board
 * a moment ago is what distinguishes a reveal from a redraw.
 */
function useFreshlyRevealed(question: FamiliadaQuestion): ReadonlySet<number> {
  const [freshIndices, setFreshIndices] = useState<ReadonlySet<number>>(() => new Set());
  const seenRef = useRef<{ questionId: string; indices: ReadonlySet<number> } | null>(null);
  const audioPlayer = useAudioPlayer();

  useEffect(() => {
    const current = new Set(question.revealedAnswers.map((slot) => slot.index));
    const seen = seenRef.current;
    seenRef.current = { questionId: question.questionId, indices: current };

    if (seen === null || seen.questionId !== question.questionId) {
      setFreshIndices(new Set());
      return;
    }

    const fresh = new Set([...current].filter((index) => !seen.indices.has(index)));

    if (fresh.size > 0) {
      setFreshIndices(fresh);

      // One cue per reveal, not one per slot — and none at all once the
      // question is decided, because the mop-up turns over everything
      // nobody reached, which is the opposite of a correct answer.
      if (!question.isResolved) {
        audioPlayer.play("correctAnswer");
      }
    }
  }, [question.questionId, question.revealedAnswers, question.isResolved, audioPlayer]);

  return freshIndices;
}
