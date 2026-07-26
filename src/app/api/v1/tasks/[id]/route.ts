import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { logger } from "@/lib/logger";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();

    const task = await db.task.update({
      where: { id },
      data: {
        status: body.status !== undefined ? body.status : undefined,
        priority: body.priority !== undefined ? body.priority : undefined,
        title: body.title !== undefined ? body.title : undefined,
        dueDate: body.dueDate !== undefined ? new Date(body.dueDate) : undefined,
      },
    });

    return NextResponse.json({ task });
  } catch (error) {
    logger.error("Failed to update task", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    await db.task.delete({
      where: { id },
    });

    return NextResponse.json({ message: "Task deleted successfully" });
  } catch (error) {
    logger.error("Failed to delete task", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
