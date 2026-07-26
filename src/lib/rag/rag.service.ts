import { hybridSearchEngine } from "./hybrid-search";
import { AIProviderFactory } from "../ai/factory";
import { ChatMessage } from "../ai/types";
import { logger } from "../logger";

export interface Citation {
  documentId: string;
  documentTitle: string;
  pageNumber?: number;
  snippet: string;
}

export interface RAGAnswerResponse {
  answer: string;
  citations: Citation[];
  chunksUsed: number;
}

export class RAGService {
  /**
   * Format context chunks for prompt injection with explicit source labels.
   */
  public formatContextWithCitations(chunks: Array<{ content: string; pageNumber?: number; metadata?: any; documentId: string }>): { contextText: string; citations: Citation[] } {
    const citations: Citation[] = [];
    const contextLines: string[] = [];

    chunks.forEach((chunk, index) => {
      const docTitle = chunk.metadata?.documentTitle || "Document";
      const pageInfo = chunk.pageNumber ? `, Page: ${chunk.pageNumber}` : "";
      const sourceLabel = `[Doc: ${docTitle}${pageInfo}]`;

      citations.push({
        documentId: chunk.documentId,
        documentTitle: docTitle,
        pageNumber: chunk.pageNumber,
        snippet: chunk.content.slice(0, 150) + "...",
      });

      contextLines.push(`Source ${index + 1} ${sourceLabel}:\n"${chunk.content}"`);
    });

    return {
      contextText: contextLines.join("\n\n"),
      citations,
    };
  }

  /**
   * Execute full RAG Query and return grounded response with source citations via Groq AI.
   */
  public async answerQuestion(
    userPrompt: string,
    workspaceId: string,
    documentId?: string,
    conversationHistory: ChatMessage[] = []
  ): Promise<RAGAnswerResponse> {
    logger.info("Processing RAG question via Groq AI", { userPrompt, workspaceId, documentId });

    // 1. Retrieve top-N relevant context chunks via Hybrid Search
    const relevantChunks = await hybridSearchEngine.search(userPrompt, workspaceId, documentId, 5);

    if (relevantChunks.length === 0) {
      return {
        answer: "I couldn't find any relevant information in your uploaded study documents to answer this question. Please upload notes or lecture files related to this topic.",
        citations: [],
        chunksUsed: 0,
      };
    }

    // 2. Format context and citations
    const { contextText, citations } = this.formatContextWithCitations(relevantChunks);

    // 3. Assemble Grounded System Prompt
    const systemPrompt = `You are ASP, an expert academic study assistant powered by Groq Llama 3. Answer the student's question strictly using the provided context chunks.
Do NOT use external knowledge. If the answer cannot be deduced from the provided context, state clearly that the uploaded documents do not contain enough information.
For every claim or statement in your answer, append an inline source citation tag matching the format [Doc: {file_name}, Page: {page_num}].

PROVIDED DOCUMENT CONTEXT:
${contextText}`;

    // 4. Generate grounded completion via Groq Provider
    const groq = AIProviderFactory.getProvider();
    const completion = await groq.generateText(userPrompt, systemPrompt);

    return {
      answer: completion.text,
      citations,
      chunksUsed: relevantChunks.length,
    };
  }
}

export const ragService = new RAGService();
