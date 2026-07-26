import { describe, it, expect } from "vitest";
import { vectorStore } from "../lib/rag/vector-store";
import { hybridSearchEngine } from "../lib/rag/hybrid-search";
import { ragService } from "../lib/rag/rag.service";
import { summaryGenerator } from "../lib/ai/generators/summary.generator";
import { flashcardGenerator } from "../lib/ai/generators/flashcard.generator";
import { quizGenerator } from "../lib/ai/generators/quiz.generator";

describe("Phase 3: RAG Vector Engine & AI Studio", () => {
  it("should calculate cosine similarity correctly", () => {
    const vecA = [1, 0, 0];
    const vecB = [1, 0, 0];
    const vecC = [0, 1, 0];

    const simExact = vectorStore.cosineSimilarity(vecA, vecB);
    expect(simExact).toBeCloseTo(1.0);

    const simOrthogonal = vectorStore.cosineSimilarity(vecA, vecC);
    expect(simOrthogonal).toBeCloseTo(0.0);
  });

  it("should fuse rankings correctly using Reciprocal Rank Fusion (RRF)", () => {
    const vectorResults = [
      { chunkId: "c1", documentId: "d1", content: "Chunk 1", score: 0.9 },
      { chunkId: "c2", documentId: "d1", content: "Chunk 2", score: 0.8 },
    ];
    const keywordResults = [
      { chunkId: "c2", documentId: "d1", content: "Chunk 2", score: 1.0 },
      { chunkId: "c3", documentId: "d2", content: "Chunk 3", score: 0.5 },
    ];

    const fused = hybridSearchEngine.combineRankings(vectorResults, keywordResults);

    expect(fused.length).toBeGreaterThan(0);
    // Chunk c2 appeared in both ranks, so it should rank highest in RRF
    expect(fused[0].chunkId).toBe("c2");
  });

  it("should format RAG context with explicit source citations", () => {
    const chunks = [
      {
        content: "Virtual memory uses page tables.",
        pageNumber: 12,
        metadata: { documentTitle: "OS_Lec4.pdf" },
        documentId: "doc-1",
      },
    ];

    const formatted = ragService.formatContextWithCitations(chunks);

    expect(formatted.contextText).toContain("[Doc: OS_Lec4.pdf, Page: 12]");
    expect(formatted.citations.length).toBe(1);
    expect(formatted.citations[0].documentTitle).toBe("OS_Lec4.pdf");
  });

  it("should generate structured summary fallback objects", async () => {
    const res = await summaryGenerator.generateSummary("Virtual memory decouples logical memory from physical RAM.", "OS Chapter");

    expect(res.title).toBeDefined();
    expect(res.keyTakeaways.length).toBeGreaterThan(0);
    expect(res.revisionBullets.length).toBeGreaterThan(0);
  });

  it("should generate flashcard decks with front and back sides", async () => {
    const deck = await flashcardGenerator.generateFlashcards("Virtual memory and MMU page translation.", "OS Flashcards");

    expect(deck.cards.length).toBeGreaterThan(0);
    expect(deck.cards[0].front).toBeDefined();
    expect(deck.cards[0].back).toBeDefined();
  });

  it("should generate practice quiz questions with detailed explanations", async () => {
    const quiz = await quizGenerator.generateQuiz("Virtual memory and MMU page translation.", "OS Quiz");

    expect(quiz.questions.length).toBeGreaterThan(0);
    expect(quiz.questions[0].options.length).toBe(4);
    expect(quiz.questions[0].explanation).toBeDefined();
  });
});
