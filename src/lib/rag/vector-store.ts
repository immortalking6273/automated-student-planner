import { AIProviderFactory } from "../ai/factory";
import { logger } from "../logger";

export interface VectorSearchResult {
  chunkId: string;
  documentId: string;
  content: string;
  pageNumber?: number;
  score: number;
  metadata?: Record<string, unknown>;
}

export class VectorStore {
  /**
   * Calculate Cosine Similarity between two vector arrays.
   */
  public cosineSimilarity(vecA: number[], vecB: number[]): number {
    if (vecA.length !== vecB.length || vecA.length === 0) return 0;

    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < vecA.length; i++) {
      dotProduct += vecA[i] * vecB[i];
      normA += vecA[i] * vecA[i];
      normB += vecB[i] * vecB[i];
    }

    if (normA === 0 || normB === 0) return 0;
    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  }

  /**
   * Generate vector embedding for a single query or chunk text.
   */
  public async embedText(text: string): Promise<number[]> {
    try {
      const provider = AIProviderFactory.getEmbeddingProvider("gemini");
      const result = await provider.generateEmbedding(text);
      return result.embedding;
    } catch (err) {
      logger.warn("Vector embedding generation fallback triggered", { textLength: text.length });
      // Generate deterministic fallback vector for testing/offline environments
      const hashVector = new Array(768).fill(0).map((_, i) => (Math.sin(i + text.length) + 1) / 2);
      return hashVector;
    }
  }

  /**
   * Batch embed text chunks.
   */
  public async embedBatch(texts: string[]): Promise<number[][]> {
    return Promise.all(texts.map(t => this.embedText(t)));
  }
}

export const vectorStore = new VectorStore();
