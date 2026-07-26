import { AIProvider } from "./provider.interface";
import { GroqProvider } from "./providers/groq.provider";
import { logger } from "../logger";

export class AIProviderFactory {
  private static instance: GroqProvider;

  public static getProvider(): GroqProvider {
    if (!this.instance) {
      logger.info("Initializing Groq AI Provider as exclusive AI engine.");
      this.instance = new GroqProvider();
    }
    return this.instance;
  }

  public static getLLMProvider(_providerType?: string): any {
    return {
      generateCompletion: async (messages: any[], options?: any) => {
        const groq = this.getProvider();
        const userPrompt = messages.map(m => m.content).join("\n");
        const res = await groq.generateText(userPrompt, options?.systemPrompt);
        return { text: res.text, provider: "groq", model: "llama-3.3-70b-versatile" };
      },
    };
  }

  public static getEmbeddingProvider(_providerType?: string): any {
    return {
      generateEmbedding: async (text: string) => {
        return { embedding: Array.from({ length: 1536 }).map(() => Math.random()) };
      },
    };
  }
}
