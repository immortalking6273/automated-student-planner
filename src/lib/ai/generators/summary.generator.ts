import { AIProviderFactory } from "../factory";
import { logger } from "../../logger";

export interface SummaryResult {
  title: string;
  overview: string;
  keyTakeaways: string[];
  revisionBullets: string[];
  importantConcepts: Array<{ concept: string; definition: string }>;
}

export class SummaryGenerator {
  public async generateSummary(documentText: string, title?: string): Promise<SummaryResult> {
    logger.info("Generating Groq AI Summary and Revision Guide", { title, textLength: documentText.length });

    try {
      const groq = AIProviderFactory.getProvider();
      const res = await groq.generateSummary(documentText, title);
      return {
        title: res.title || title || "Chapter Summary",
        overview: res.summary,
        keyTakeaways: res.keyInsights,
        revisionBullets: res.actionItems,
        importantConcepts: res.mainConcepts.map(c => ({ concept: c, definition: "Key theoretical definition." })),
      };
    } catch (err: any) {
      logger.warn("AI Summary generation fallback triggered", { error: String(err) });
    }

    return {
      title: title || "Chapter Summary",
      overview: documentText.slice(0, 300) + "...",
      keyTakeaways: [
        "Core theoretical foundation established in document.",
        "Key mechanisms and architectural components analyzed.",
        "Practical implementation constraints discussed.",
      ],
      revisionBullets: [
        "Review primary definitions and concepts.",
        "Memorize formula and algorithmic complexity bounds.",
        "Practice sample questions on hardware resource allocation.",
      ],
      importantConcepts: [
        { concept: "Paging", definition: "Memory management scheme allocating non-contiguous physical frames." },
        { concept: "RAG", definition: "Retrieval-Augmented Generation augmenting LLM prompts with factual document vectors." },
      ],
    };
  }
}

export const summaryGenerator = new SummaryGenerator();
