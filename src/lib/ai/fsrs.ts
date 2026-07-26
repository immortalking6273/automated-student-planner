export type Rating = 1 | 2 | 3 | 4; // 1: Again, 2: Hard, 3: Good, 4: Easy
export type State = "New" | "Learning" | "Review" | "Mastered";

export interface FSRSCardState {
  interval: number; // Days until next review
  repetition: number;
  easeFactor: number;
  stability: number;
  difficulty: number;
  state: State;
  nextReview: Date;
}

export class FSRSEngine {
  /**
   * Calculate next state and scheduling interval using FSRS spaced repetition rules.
   */
  public calculateNextReview(
    currentState: Partial<FSRSCardState>,
    rating: Rating
  ): FSRSCardState {
    const currentInterval = currentState.interval || 1;
    const currentRepetition = currentState.repetition || 0;
    const currentEase = currentState.easeFactor || 2.5;
    const currentStability = currentState.stability || 1.0;
    const currentDifficulty = currentState.difficulty || 5.0;

    let nextInterval = currentInterval;
    let nextRepetition = currentRepetition + 1;
    let nextEase = currentEase;
    let nextStability = currentStability;
    let nextDifficulty = currentDifficulty;
    let nextState: State = "Learning";

    switch (rating) {
      case 1: // Again
        nextInterval = 1;
        nextRepetition = 0;
        nextEase = Math.max(1.3, currentEase - 0.2);
        nextDifficulty = Math.min(10.0, currentDifficulty + 1.0);
        nextStability = Math.max(0.5, currentStability * 0.5);
        nextState = "Learning";
        break;

      case 2: // Hard
        nextInterval = Math.max(1, Math.round(currentInterval * 1.2));
        nextEase = Math.max(1.3, currentEase - 0.15);
        nextDifficulty = Math.min(10.0, currentDifficulty + 0.5);
        nextStability = currentStability * 1.2;
        nextState = "Review";
        break;

      case 3: // Good
        nextInterval = Math.max(1, Math.round(currentInterval * currentEase));
        nextEase = currentEase;
        nextStability = currentStability * 2.0;
        nextState = nextInterval > 30 ? "Mastered" : "Review";
        break;

      case 4: // Easy
        nextInterval = Math.max(2, Math.round(currentInterval * currentEase * 1.3));
        nextEase = currentEase + 0.15;
        nextDifficulty = Math.max(1.0, currentDifficulty - 0.5);
        nextStability = currentStability * 3.0;
        nextState = nextInterval > 21 ? "Mastered" : "Review";
        break;
    }

    const nextReview = new Date();
    nextReview.setDate(nextReview.getDate() + nextInterval);

    return {
      interval: nextInterval,
      repetition: nextRepetition,
      easeFactor: nextEase,
      stability: nextStability,
      difficulty: nextDifficulty,
      state: nextState,
      nextReview,
    };
  }
}

export const fsrsEngine = new FSRSEngine();
