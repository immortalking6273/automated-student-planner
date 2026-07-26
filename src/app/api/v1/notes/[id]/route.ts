import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { logger } from "@/lib/logger";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const note = await db.note.findUnique({
      where: { id },
    });

    if (!note) {
      return NextResponse.json({ error: "Note not found" }, { status: 404 });
    }

    return NextResponse.json({ note });
  } catch (error) {
    logger.error("Failed to fetch note details", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();

    const { title, contentJson, contentText } = body;

    const note = await db.note.update({
      where: { id },
      data: {
        title: title !== undefined ? title : undefined,
        contentJson: contentJson !== undefined ? contentJson : undefined,
        contentText: contentText !== undefined ? contentText : undefined,
      },
    });

    return NextResponse.json({ note, message: "Autosaved successfully" });
  } catch (error) {
    logger.error("Failed to update note", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    await db.note.delete({
      where: { id },
    });

    logger.info("Note deleted successfully", { noteId: id });

    return NextResponse.json({ message: "Note deleted successfully" });
  } catch (error) {
    logger.error("Failed to delete note", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
