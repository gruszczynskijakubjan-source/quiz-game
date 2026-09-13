import { useState } from "react";
import {
  CLASSIC_QUIZ_GAME_MODE_ID,
  astraSignalTheme,
  classicQuizModeConfigSchema,
  type Question,
  type Quiz,
  type Theme,
} from "@quiz-game/contracts";
import { ThemeProvider } from "../../theme/theme-provider.js";
import { ThemeEditorForm } from "./ThemeEditorForm.js";
import { ClassicQuizQuestionEditor } from "./ClassicQuizQuestionEditor.js";
import { PrimaryButton } from "../../shared/ui/PrimaryButton.js";
import { exportQuizFile } from "./export-quiz-file.js";

function createBlankQuestion(orderIndex: number): Question {
  return {
    id: crypto.randomUUID(),
    orderIndex,
    prompt: "",
    answerKey: { options: ["", ""], correctOptionIndex: 0 },
  };
}

function createBlankQuiz(): Quiz {
  return {
    id: crypto.randomUUID(),
    title: "",
    rounds: [
      {
        id: crypto.randomUUID(),
        gameModeId: CLASSIC_QUIZ_GAME_MODE_ID,
        orderIndex: 0,
        modeConfig: classicQuizModeConfigSchema.parse({}),
        questions: [createBlankQuestion(0)],
      },
    ],
  };
}

/**
 * The quiz creator from docs/00-assumptions.md §3.7: authors a quiz's
 * content and its theme side by side, with a live preview, and exports both
 * as one file via export-quiz-file.ts (docs/21-quiz-versioning.md).
 */
export function QuizCreatorScreen(): JSX.Element {
  const [quiz, setQuiz] = useState<Quiz>(createBlankQuiz);
  const [theme, setTheme] = useState<Theme>(astraSignalTheme);
  const [titleError, setTitleError] = useState<string | null>(null);
  const [exportMessage, setExportMessage] = useState<string | null>(null);

  const [round] = quiz.rounds;

  function updateTitle(title: string): void {
    setQuiz({ ...quiz, title });
    if (titleError !== null && title.trim().length > 0) {
      setTitleError(null);
    }
  }

  function updateQuestion(index: number, next: Question): void {
    const questions = round.questions.map((question, questionIndex) =>
      questionIndex === index ? next : question,
    );
    setQuiz({ ...quiz, rounds: [{ ...round, questions }] });
  }

  function addQuestion(): void {
    const questions = [...round.questions, createBlankQuestion(round.questions.length)];
    setQuiz({ ...quiz, rounds: [{ ...round, questions }] });
  }

  function removeQuestion(index: number): void {
    if (round.questions.length <= 1) {
      return;
    }
    const questions = round.questions.filter((_, questionIndex) => questionIndex !== index);
    setQuiz({ ...quiz, rounds: [{ ...round, questions }] });
  }

  function handleExport(): void {
    if (quiz.title.trim().length === 0) {
      setTitleError("Give the quiz a title first.");
      setExportMessage(null);
      return;
    }

    const result = exportQuizFile(quiz, theme);
    setExportMessage(result.outcome === "downloaded" ? "Downloaded." : result.issues.join("; "));
  }

  return (
    <ThemeProvider theme={theme}>
      <div style={{ maxWidth: "48rem", margin: "0 auto", padding: "2rem", display: "grid", gap: "2rem" }}>
        <section style={{ display: "grid", gap: "0.75rem" }}>
          <h1 className="text-display" style={{ fontSize: "1.5rem", margin: 0 }}>
            Quiz creator
          </h1>
          <input
            value={quiz.title}
            onChange={(event) => updateTitle(event.target.value)}
            placeholder="Quiz title"
            style={{ padding: "0.6rem 0.8rem", borderRadius: "8px", border: "1px solid var(--theme-ink-muted)", background: "transparent", color: "var(--theme-ink)" }}
          />
          {titleError !== null && <p style={{ color: "#e2504f", fontSize: "0.8rem", margin: 0 }}>{titleError}</p>}
        </section>

        <section style={{ display: "grid", gap: "0.75rem" }}>
          <h2 className="text-mono" style={{ fontSize: "0.85rem", margin: 0 }}>
            Round 1 — Classic quiz
          </h2>
          {round.questions.map((question, index) => (
            <ClassicQuizQuestionEditor
              key={question.id}
              question={question}
              onChange={(next) => updateQuestion(index, next)}
              onRemove={() => removeQuestion(index)}
            />
          ))}
          <PrimaryButton onClick={addQuestion}>Add question</PrimaryButton>
        </section>

        <section style={{ display: "grid", gap: "0.75rem" }}>
          <h2 className="text-mono" style={{ fontSize: "0.85rem", margin: 0 }}>
            Theme
          </h2>
          <ThemeEditorForm theme={theme} onChange={setTheme} />
        </section>

        <section style={{ display: "grid", gap: "0.5rem" }}>
          <PrimaryButton onClick={handleExport}>Export quiz file</PrimaryButton>
          {exportMessage !== null && <p className="text-muted" style={{ fontSize: "0.8rem", margin: 0 }}>{exportMessage}</p>}
        </section>
      </div>
    </ThemeProvider>
  );
}
