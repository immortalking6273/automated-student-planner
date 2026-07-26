import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { logger } from "@/lib/logger";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get("query") || "";
    const workspaceId = searchParams.get("workspaceId");

    if (!workspaceId) {
      return NextResponse.json({ error: "workspaceId is required" }, { status: 400 });
    }

    const [notes, documents, tasks] = await Promise.all([
      db.note.findMany({
        where: {
          workspaceId,
          title: { contains: query, mode: "insensitive" },
        },
        take: 5,
      }),
      db.document.findMany({
        where: {
          workspaceId,
          title: { contains: query, mode: "insensitive" },
        },
        take: 5,
      }),
      db.task.findMany({
        where: {
          workspaceId,
          title: { contains: query, mode: "insensitive" },
        },
        take: 5,
      }),
    ]);

    return NextResponse.json({
      query,
      results: {
        notes,
        documents,
        tasks,
      },
    });
  } catch (error) {
    logger.error("Universal search failed", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
