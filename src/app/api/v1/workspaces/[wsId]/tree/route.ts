import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { logger } from "@/lib/logger";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ wsId: string }> }
) {
  try {
    const { wsId } = await params;

    const folders = await db.folder.findMany({
      where: { workspaceId: wsId },
      orderBy: { name: "asc" },
    });

    const documents = await db.document.findMany({
      where: { workspaceId: wsId },
      select: {
        id: true,
        title: true,
        fileType: true,
        fileSize: true,
        folderId: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    });

    const notes = await db.note.findMany({
      where: { workspaceId: wsId },
      select: {
        id: true,
        title: true,
        folderId: true,
        updatedAt: true,
      },
      orderBy: { updatedAt: "desc" },
    });

    return NextResponse.json({
      workspaceId: wsId,
      folders,
      documents,
      notes,
    });
  } catch (error) {
    logger.error("Failed to fetch workspace tree", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
