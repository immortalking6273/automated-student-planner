import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { quizGenerator } from "@/lib/ai/generators/quiz.generator";
import { db } from "@/lib/db";
import { logger } from "@/lib/logger";

const generateSchema = z.object({
  documentId: z.string().uuid().optional(),
  noteId: z.string().uuid().optional(),
  text: z.string().optional(),
  questionCount: z.number().default(5),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validated = generateSchema.parse(body);

    let documentText = validated.text || "";
    let title = "Practice Quiz";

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

    const quiz = await quizGenerator.generateQuiz(documentText, title, validated.questionCount);
    return NextResponse.json({ quiz });
  } catch (error) {
    logger.error("Failed to generate AI Quiz", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
