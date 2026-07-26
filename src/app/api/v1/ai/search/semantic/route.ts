import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { hybridSearchEngine } from "@/lib/rag/hybrid-search";
import { logger } from "@/lib/logger";

const searchSchema = z.object({
  query: z.string().min(1, "Search query is required"),
  workspaceId: z.string().uuid("Invalid workspace ID"),
  documentId: z.string().uuid().optional(),
  limit: z.number().default(5),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validated = searchSchema.parse(body);

    const results = await hybridSearchEngine.search(
      validated.query,
      validated.workspaceId,
      validated.documentId,
      validated.limit
    );

    return NextResponse.json({ results, query: validated.query });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors[0].message }, { status: 400 });
    }
    logger.error("Universal Semantic Search failed", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
