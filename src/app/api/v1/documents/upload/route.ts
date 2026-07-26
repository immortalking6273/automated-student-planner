import { NextRequest, NextResponse } from "next/server";
import { ingestionService } from "@/lib/ingestion/ingestion.service";
import { logger } from "@/lib/logger";

const ALLOWED_EXTENSIONS = [".pdf", ".docx", ".pptx", ".txt", ".md", ".png", ".jpg", ".jpeg", ".webp", ".bmp"];
const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024; // 50MB max

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const workspaceId = formData.get("workspaceId") as string | null;
    const folderId = formData.get("folderId") as string | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided in form data" }, { status: 400 });
    }

    if (!workspaceId) {
      return NextResponse.json({ error: "Workspace ID is required" }, { status: 400 });
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { error: "File size exceeds maximum permitted limit of 50MB" },
        { status: 400 }
      );
    }

    // Sanitize filename against path traversal attacks
    const sanitizedFileName = file.name.replace(/[^a-zA-Z0-9_.-]/g, "_");
    const ext = sanitizedFileName.substring(sanitizedFileName.lastIndexOf(".")).toLowerCase();

    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      return NextResponse.json(
        { error: `File type '${ext}' is not supported. Permitted types: ${ALLOWED_EXTENSIONS.join(", ")}` },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const result = await ingestionService.processDocument(
      buffer,
      sanitizedFileName,
      workspaceId,
      folderId || undefined
    );

    return NextResponse.json(
      {
        message: "Document uploaded and ingested successfully",
        document: result.document,
        chunkCount: result.chunkCount,
        pageCount: result.pageCount,
      },
      { status: 201 }
    );
  } catch (error: any) {
    logger.error("Failed to upload document", error);
    const statusCode = error.statusCode || 500;
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: statusCode });
  }
}
