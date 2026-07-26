import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { summaryGenerator } from "@/lib/ai/generators/summary.generator";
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
    let title = "Study Guide";

    if (validated.documentId) {
      const doc = await db.document.findUnique({
        where: { id: validated.documentId },
        include: { chunks: true },
      });
      if (doc) {
        title = doc.title;
        documentText = doc.chunks.map(c => c.content).join("\n\n");
      }
    } else if (validated.noteId) {
      const note = await db.note.findUnique({ where: { id: validated.noteId } });
      if (note) {
        title = note.title;
        documentText = note.contentText;
      }
    }

    if (!documentText) {
      documentText = "Virtual memory allows process execution outside physical memory using page tables and paging algorithms.";
    }

    const summary = await summaryGenerator.generateSummary(documentText, title);
    return NextResponse.json({ summary });
  } catch (error) {
    logger.error("Failed to generate AI Summary", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
