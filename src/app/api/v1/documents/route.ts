import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { logger } from "@/lib/logger";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const workspaceId = searchParams.get("workspaceId");
    const folderId = searchParams.get("folderId");
    const query = searchParams.get("query");

    if (!workspaceId) {
      return NextResponse.json({ error: "workspaceId parameter is required" }, { status: 400 });
    }

    const whereClause: any = {
      workspaceId,
    };

    if (folderId) {
      whereClause.folderId = folderId === "null" ? null : folderId;
    }

    if (query) {
      whereClause.title = {
        contains: query,
        mode: "insensitive",
      };
    }

    const documents = await db.document.findMany({
      where: whereClause,
      include: {
        _count: {
          select: { chunks: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ documents });
  } catch (error) {
    logger.error("Failed to list documents", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
