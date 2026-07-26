import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { mindMapGenerator } from "@/lib/ai/generators/mindmap.generator";
import { db } from "@/lib/db";
import { logger } from "@/lib/logger";

const generateSchema = z.object({
  documentId: z.string().uuid().optional(),
  noteId: z.string().uuid().optional(),
  text: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validated = generateSchema.parse(body);

    let documentText = validated.text || "";
    let title = "Topic Hierarchy";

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

    const mindMap = await mindMapGenerator.generateMindMap(documentText, title);
    return NextResponse.json({ mindMap });
  } catch (error) {
    logger.error("Failed to generate AI MindMap", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
