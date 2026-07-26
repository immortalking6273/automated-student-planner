import { describe, it, expect } from "vitest";
import { fsrsEngine } from "@/lib/ai/fsrs";

describe("FSRS Spaced Repetition Engine", () => {
  it("should calculate correct interval and state when rated 'Good'", () => {
    const initialState = { interval: 1, repetition: 0, easeFactor: 2.5 };
    const nextState = fsrsEngine.calculateNextReview(initialState, 3);

    expect(nextState.interval).toBeGreaterThanOrEqual(2);
    expect(nextState.repetition).toBe(1);
    expect(nextState.state).toBe("Review");
  });

  it("should reset interval to 1 day and lower ease when rated 'Again'", () => {
    const initialState = { interval: 10, repetition: 5, easeFactor: 2.5 };
    const nextState = fsrsEngine.calculateNextReview(initialState, 1);

    expect(nextState.interval).toBe(1);
    expect(nextState.repetition).toBe(0);
    expect(nextState.easeFactor).toBeLessThan(2.5);
    expect(nextState.state).toBe("Learning");
  });

  it("should promote card to 'Mastered' state on high interval for 'Easy' rating", () => {
    const initialState = { interval: 15, repetition: 3, easeFactor: 2.5 };
    const nextState = fsrsEngine.calculateNextReview(initialState, 4);

    expect(nextState.interval).toBeGreaterThan(21);
    expect(nextState.state).toBe("Mastered");
  });
});
