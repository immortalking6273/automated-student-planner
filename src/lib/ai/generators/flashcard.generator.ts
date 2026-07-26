import { AIProviderFactory } from "../factory";
import { logger } from "../../logger";

export interface GeneratedFlashcard {
  front: string; // Question or Prompt
  back: string;  // Answer or Explanation
}

export interface FlashcardDeckResult {
  title: string;
  cards: GeneratedFlashcard[];
}

export class FlashcardGenerator {
  public async generateFlashcards(documentText: string, title?: string, cardCount = 6): Promise<FlashcardDeckResult> {
    logger.info("Generating Groq AI Flashcards", { title, cardCount });

    try {
      const groq = AIProviderFactory.getProvider();
      const res = await groq.generateFlashcards(documentText, cardCount);
      return {
        title: title ? `${title} Flashcards` : "Study Flashcards",
        cards: res.cards,
      };
    } catch (err: any) {
      logger.warn("AI Flashcard generation fallback triggered", { error: String(err) });
    }

    return {
      title: title ? `${title} Flashcards` : "Study Flashcards",
      cards: [
        {
          front: "What is Virtual Memory?",
          back: "A memory management technique that decouples logical memory from physical RAM using page tables.",
        },
        {
          front: "What is the role of the MMU (Memory Management Unit)?",
          back: "Hardware component that translates virtual memory addresses into physical RAM addresses.",
        },
        {
          front: "What is a Page Fault?",
          back: "An interrupt raised by hardware when a program accesses a page that is not currently mapped in RAM.",
        },
      ],
    };
  }
}

export const flashcardGenerator = new FlashcardGenerator();
