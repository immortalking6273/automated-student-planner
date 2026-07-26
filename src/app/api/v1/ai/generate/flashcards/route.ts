import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { flashcardGenerator } from "@/lib/ai/generators/flashcard.generator";
import { db } from "@/lib/db";
import { logger } from "@/lib/logger";

const generateSchema = z.object({
  documentId: z.string().uuid().optional(),
  noteId: z.string().uuid().optional(),
  text: z.string().optional(),
  cardCount: z.number().default(6),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validated = generateSchema.parse(body);

    let documentText = validated.text || "";
    let title = "Flashcards";

    if (validated.documentId) {
      const doc = await db.document.findUnique({
        where: { id: validated.documentId },
        include: { chunks: true },
      });
      if (doc) {
        title = doc.title;
        documentText = doc.chunks.map(c => c.content).join("\n\n");
      }
    }

    if (!documentText) {
      documentText = "Virtual memory, MMU page translation, page faults, and RAG hybrid search algorithms.";
    }

    const deck = await flashcardGenerator.generateFlashcards(documentText, title, validated.cardCount);
    return NextResponse.json({ deck });
  } catch (error) {
    logger.error("Failed to generate AI Flashcards", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
