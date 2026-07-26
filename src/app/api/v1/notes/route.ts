import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { logger } from "@/lib/logger";

const createNoteSchema = z.object({
  title: z.string().min(1, "Title is required"),
  workspaceId: z.string().min(1, "Invalid workspace ID"),
  folderId: z.string().optional().nullable(),
  authorId: z.string().min(1, "Invalid author ID"),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validated = createNoteSchema.parse(body);

    const initialContent = {
      version: 1,
      blocks: [
        {
          id: "block-1",
          type: "heading_1",
          content: validated.title,
        },
        {
          id: "block-2",
          type: "paragraph",
          content: "Start typing your note or press '/' for commands...",
        },
      ],
    };

    const note = await db.note.create({
      data: {
        title: validated.title,
        contentJson: initialContent as any,
        contentText: `${validated.title}\nStart typing your note...`,
        workspaceId: validated.workspaceId,
        folderId: validated.folderId || null,
        authorId: validated.authorId,
      },
    });

    logger.info("Note created successfully", { noteId: note.id, title: note.title });

    return NextResponse.json({ note }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors[0].message }, { status: 400 });
    }
    logger.error("Failed to create note", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const workspaceId = searchParams.get("workspaceId");
    const folderId = searchParams.get("folderId");

    if (!workspaceId) {
      return NextResponse.json({ error: "workspaceId is required" }, { status: 400 });
    }

    const whereClause: any = { workspaceId };
    if (folderId) {
      whereClause.folderId = folderId === "null" ? null : folderId;
    }

    const notes = await db.note.findMany({
      where: whereClause,
      select: {
        id: true,
        title: true,
        folderId: true,
        updatedAt: true,
        createdAt: true,
      },
      orderBy: { updatedAt: "desc" },
    });

    return NextResponse.json({ notes });
  } catch (error) {
    logger.error("Failed to list notes", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
