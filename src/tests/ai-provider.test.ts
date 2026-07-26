import { describe, it, expect } from "vitest";
import { AIProviderFactory } from "../lib/ai/factory";

describe("Groq Exclusive AI Provider Layer", () => {
  it("should instantiate Groq provider by default", () => {
    const provider = AIProviderFactory.getProvider();
    expect(provider).toBeDefined();
  });

  it("should generate completions using Groq LLM wrapper", async () => {
    const provider = AIProviderFactory.getLLMProvider();
    const res = await provider.generateCompletion([{ role: "user", content: "Test prompt" }]);
    expect(res).toBeDefined();
    expect(res.provider).toBe("groq");
  });
});
