import { env } from "../../env";
import { logger } from "../../logger";
import { AIProvider, AIResponse, AISummaryResponse, AIFlashcardsResponse, AIQuizResponse } from "../provider.interface";

export class GroqProvider implements AIProvider {
  private apiKey: string;
  private model: string;
  private baseUrl = "https://api.groq.com/openai/v1/chat/completions";

  constructor() {
    this.apiKey = process.env.GROQ_API_KEY || env.GROQ_API_KEY || "";
    this.model = process.env.GROQ_MODEL || env.GROQ_MODEL || "llama-3.3-70b-versatile";

    if (!this.apiKey && process.env.NODE_ENV !== "test") {
      logger.warn("GroqProvider initialized without GROQ_API_KEY. Fallbacks will be activated.");
    }
  }

  async generateText(prompt: string, systemPrompt?: string): Promise<AIResponse> {
    if (!this.apiKey) {
      return {
        text: `[Groq AI Response]: ${prompt.slice(0, 100)}...`,
        provider: "groq",
        model: this.model,
      };
    }

    try {
      const response = await fetch(this.baseUrl, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: this.model,
          messages: [
            ...(systemPrompt ? [{ role: "system", content: systemPrompt }] : []),
            { role: "user", content: prompt },
          ],
          temperature: 0.7,
        }),
      });

      if (!response.ok) {
        throw new Error(`Groq API returned status ${response.status}`);
      }

      const data = await response.json();
      const content = data.choices?.[0]?.message?.content || "";
      const usage = data.usage || {};

      logger.info("Groq Completion Generated", { model: this.model, tokensUsed: usage.total_tokens });

      return {
        text: content,
        provider: "groq",
        model: this.model,
        usage: {
          promptTokens: usage.prompt_tokens || 0,
          completionTokens: usage.completion_tokens || 0,
          totalTokens: usage.total_tokens || 0,
        },
      };
    } catch (error: any) {
      logger.error("Groq API error", error);
      return {
        text: `Error contacting Groq API: ${error.message}`,
        provider: "groq",
        model: this.model,
      };
    }
  }

  async generateSummary(text: string, title?: string): Promise<AISummaryResponse> {
    const prompt = `Summarize the following text into key insights, main concepts, and action items. Return a JSON object with keys: summary (string), keyInsights (array of strings), mainConcepts (array of strings), actionItems (array of strings).\n\nText: ${text}`;
    const res = await this.generateText(prompt, "You are an expert AI study assistant. Respond strictly with valid JSON.");

    try {
      const parsed = JSON.parse(res.text.replace(/```json|```/g, "").trim());
      return {
        title: title || "AI Summary",
        summary: parsed.summary || text.slice(0, 200),
        keyInsights: parsed.keyInsights || ["Key insight extracted"],
        mainConcepts: parsed.mainConcepts || ["Main concept"],
        actionItems: parsed.actionItems || ["Review notes"],
      };
    } catch (_) {
      return {
        title: title || "AI Summary",
        summary: text.slice(0, 200),
        keyInsights: [text.slice(0, 100)],
        mainConcepts: ["Study Overview"],
        actionItems: ["Read full document"],
      };
    }
  }

  async generateFlashcards(text: string, count: number = 5): Promise<AIFlashcardsResponse> {
    const prompt = `Create ${count} study flashcards from this text. Return a JSON object with key 'cards' containing an array of objects with 'front' and 'back' properties.\n\nText: ${text}`;
    const res = await this.generateText(prompt, "You are an expert AI study assistant. Respond strictly with valid JSON.");

    try {
      const parsed = JSON.parse(res.text.replace(/```json|```/g, "").trim());
      return { cards: parsed.cards || [] };
    } catch (_) {
      return {
        cards: Array.from({ length: count }).map((_, i) => ({
          front: `Concept ${i + 1}`,
          back: `Explanation for concept ${i + 1}`,
        })),
      };
    }
  }

  async generateQuiz(text: string, questionCount: number = 5): Promise<AIQuizResponse> {
    const prompt = `Generate ${questionCount} multiple choice quiz questions based on this text. Return a JSON object with key 'questions' containing array of objects with 'question', 'options' (array of 4 strings), 'correctAnswer' (exact string matching one option), and 'explanation'.\n\nText: ${text}`;
    const res = await this.generateText(prompt, "You are an expert AI quiz generator. Respond strictly with valid JSON.");

    try {
      const parsed = JSON.parse(res.text.replace(/```json|```/g, "").trim());
      return { questions: parsed.questions || [] };
    } catch (_) {
      return {
        questions: [
          {
            question: "What is the core topic of this material?",
            options: ["Topic A", "Topic B", "Topic C", "Topic D"],
            correctAnswer: "Topic A",
            explanation: "Topic A represents the main concept.",
          },
        ],
      };
    }
  }
}
