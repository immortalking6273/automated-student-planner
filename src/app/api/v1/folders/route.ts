import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { logger } from "@/lib/logger";

const createFolderSchema = z.object({
  name: z.string().min(1, "Folder name is required"),
  workspaceId: z.string().uuid("Invalid workspace ID"),
  parentId: z.string().uuid().optional().nullable(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validated = createFolderSchema.parse(body);

    const folder = await db.folder.create({
      data: {
        name: validated.name,
        workspaceId: validated.workspaceId,
        parentId: validated.parentId || null,
      },
    });

    logger.info("Folder created successfully", { folderId: folder.id, name: folder.name });

    return NextResponse.json({ folder }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors[0].message }, { status: 400 });
    }
    logger.error("Failed to create folder", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
