import { describe, expect, it } from "vitest";
import { InvalidQuestionTransitionError, QuestionStateMachine } from "./question-state-machine.js";

describe("QuestionStateMachine", () => {
  it("starts in the presenting phase", () => {
    const machine = new QuestionStateMachine();

    expect(machine.phase).toBe("presenting");
  });

  it("follows the documented happy path: presenting -> buzzInPhase -> moderatorResolution -> closed", () => {
    const machine = new QuestionStateMachine();

    machine.transitionTo("buzzInPhase");
    expect(machine.phase).toBe("buzzInPhase");

    machine.transitionTo("moderatorResolution");
    expect(machine.phase).toBe("moderatorResolution");

    machine.transitionTo("closed");
    expect(machine.phase).toBe("closed");
  });

  it("allows the ABCD fallback from moderatorResolution", () => {
    const machine = new QuestionStateMachine();
    machine.transitionTo("buzzInPhase");
    machine.transitionTo("moderatorResolution");

    machine.transitionTo("abcdPhase");

    expect(machine.phase).toBe("abcdPhase");
  });

  it("allows closing directly from abcdPhase", () => {
    const machine = new QuestionStateMachine();
    machine.transitionTo("buzzInPhase");
    machine.transitionTo("moderatorResolution");
    machine.transitionTo("abcdPhase");

    machine.transitionTo("closed");

    expect(machine.phase).toBe("closed");
  });

  it("rejects skipping a phase (presenting -> moderatorResolution)", () => {
    const machine = new QuestionStateMachine();

    expect(() => machine.transitionTo("moderatorResolution")).toThrow(
      InvalidQuestionTransitionError,
    );
  });

  it("rejects any transition once closed", () => {
    const machine = new QuestionStateMachine();
    machine.transitionTo("buzzInPhase");
    machine.transitionTo("moderatorResolution");
    machine.transitionTo("closed");

    expect(() => machine.transitionTo("abcdPhase")).toThrow(InvalidQuestionTransitionError);
  });

  it("rejects moving backward (buzzInPhase -> presenting)", () => {
    const machine = new QuestionStateMachine();
    machine.transitionTo("buzzInPhase");

    expect(() => machine.transitionTo("presenting")).toThrow(InvalidQuestionTransitionError);
  });
});
