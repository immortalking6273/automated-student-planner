import {
  ChatMessage,
  CompletionOptions,
  CompletionResponse,
  EmbeddingOptions,
  EmbeddingResponse,
  AIProviderType,
} from "./types";

export interface AIResponse {
  text: string;
  provider: string;
  model: string;
  usage?: {
    promptTokens?: number;
    completionTokens?: number;
    totalTokens?: number;
  };
}

export interface AISummaryResponse {
  title: string;
  summary: string;
  keyInsights: string[];
  mainConcepts: string[];
  actionItems: string[];
}

export interface AIFlashcardsResponse {
  cards: Array<{ front: string; back: string }>;
}

export interface AIQuizResponse {
  questions: Array<{
    question: string;
    options: string[];
    correctAnswer: string;
    explanation: string;
  }>;
}

export interface AIProvider {
  generateText(prompt: string, systemPrompt?: string): Promise<AIResponse>;
  generateSummary(text: string, title?: string): Promise<AISummaryResponse>;
  generateFlashcards(text: string, count?: number): Promise<AIFlashcardsResponse>;
  generateQuiz(text: string, count?: number): Promise<AIQuizResponse>;
}

export interface ILLMProvider {
  readonly providerName: AIProviderType;

  generateCompletion(
    messages: ChatMessage[],
    options?: CompletionOptions
  ): Promise<CompletionResponse>;

  streamCompletion?(
    messages: ChatMessage[],
    options?: CompletionOptions,
    onChunk?: (chunk: string) => void
  ): Promise<CompletionResponse>;
}

export interface IEmbeddingProvider {
  readonly providerName: AIProviderType;

  generateEmbedding(
    text: string,
    options?: EmbeddingOptions
  ): Promise<EmbeddingResponse>;

  generateBatchEmbeddings(
    texts: string[],
    options?: EmbeddingOptions
  ): Promise<EmbeddingResponse[]>;
}
