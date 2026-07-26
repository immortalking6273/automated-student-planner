import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { ragService } from "@/lib/rag/rag.service";
import { logger } from "@/lib/logger";

const chatSchema = z.object({
  prompt: z.string().min(1, "Prompt is required"),
  workspaceId: z.string().uuid("Invalid workspace ID"),
  documentId: z.string().uuid().optional(),
  history: z
    .array(
      z.object({
        role: z.enum(["system", "user", "assistant"]),
        content: z.string(),
      })
    )
    .optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validated = chatSchema.parse(body);

    const result = await ragService.answerQuestion(
      validated.prompt,
      validated.workspaceId,
      validated.documentId,
      validated.history || []
    );

    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors[0].message }, { status: 400 });
    }
    logger.error("RAG Chat failed", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
