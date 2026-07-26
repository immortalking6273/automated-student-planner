import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { storageService } from "@/lib/ingestion/storage.service";
import { logger } from "@/lib/logger";
import path from "path";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const document = await db.document.findUnique({
      where: { id },
      include: {
        chunks: {
          orderBy: { chunkIndex: "asc" },
        },
      },
    });

    if (!document) {
      return NextResponse.json({ error: "Document not found" }, { status: 404 });
    }

    const fullText = document.chunks.map(c => c.content).join("\n\n");

    return NextResponse.json({
      document,
      fullText,
      chunks: document.chunks,
    });
  } catch (error) {
    logger.error("Failed to fetch document details", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const document = await db.document.findUnique({
      where: { id },
    });

    if (!document) {
      return NextResponse.json({ error: "Document not found" }, { status: 404 });
    }

    // Try deleting physical file
    const filename = path.basename(document.fileUrl);
    const diskPath = path.join(process.cwd(), "uploads", filename);
    await storageService.deleteFile(diskPath);

    // Cascade delete DB record
    await db.document.delete({
      where: { id },
    });

    logger.info("Document deleted successfully", { documentId: id });

    return NextResponse.json({ message: "Document deleted successfully" });
  } catch (error) {
    logger.error("Failed to delete document", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
