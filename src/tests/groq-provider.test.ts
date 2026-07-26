import { describe, it, expect } from "vitest";
import { GroqProvider } from "@/lib/ai/providers/groq.provider";
import { AIProviderFactory } from "@/lib/ai/factory";

describe("Groq Exclusive AI Engine", () => {
  it("should instantiate GroqProvider as the default and only AI engine", () => {
    const provider = AIProviderFactory.getProvider();
    expect(provider).toBeDefined();
    expect(provider instanceof GroqProvider).toBe(true);
  });

  it("should generate text completion with fallback metadata when API key is unconfigured", async () => {
    const groq = new GroqProvider();
    const result = await groq.generateText("Explain Operating System Virtual Memory");

    expect(result).toBeDefined();
    expect(result.provider).toBe("groq");
    expect(result.text).toBeDefined();
  });

  it("should generate structured flashcards and quizzes via Groq engine", async () => {
    const groq = new GroqProvider();
    const flashcards = await groq.generateFlashcards("Operating System Virtual Memory concepts", 3);
    expect(flashcards.cards.length).toBeGreaterThan(0);

    const quiz = await groq.generateQuiz("Operating System Virtual Memory concepts", 2);
    expect(quiz.questions.length).toBeGreaterThan(0);
  });
});
