import { AIProviderFactory } from "../factory";
import { logger } from "../../logger";

export interface QuizQuestionResult {
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export interface QuizResult {
  title: string;
  questions: QuizQuestionResult[];
}

export class QuizGenerator {
  public async generateQuiz(documentText: string, title?: string, questionCount = 5): Promise<QuizResult> {
    logger.info("Generating Groq AI Practice Quiz", { title, questionCount });

    try {
      const groq = AIProviderFactory.getProvider();
      const res = await groq.generateQuiz(documentText, questionCount);
      return {
        title: title ? `${title} Quiz` : "Practice Quiz",
        questions: res.questions,
      };
    } catch (err: any) {
      logger.warn("AI Quiz generation fallback triggered", { error: String(err) });
    }

    return {
      title: title ? `${title} Quiz` : "Practice Quiz",
      questions: [
        {
          question: "Which component translates virtual addresses into physical addresses?",
          options: ["CPU Cache", "Memory Management Unit (MMU)", "ALU", "Disk Controller"],
          correctAnswer: "Memory Management Unit (MMU)",
          explanation: "The MMU is dedicated hardware that maps virtual memory to physical RAM frames.",
        },
      ],
    };
  }
}

export const quizGenerator = new QuizGenerator();
