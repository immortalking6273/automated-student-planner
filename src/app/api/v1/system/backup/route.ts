import { NextRequest, NextResponse } from "next/server";
import { authenticateRequest } from "@/lib/auth/middleware";
import { db } from "@/lib/db";
import { logger } from "@/lib/logger";

export async function GET(req: NextRequest) {
  try {
    const user = authenticateRequest(req);

    const workspace = await db.workspace.findFirst({
      where: { ownerId: user.userId },
    });

    if (!workspace) {
      return NextResponse.json({ success: true, backup: { workspace: null, notes: [], tasks: [], documents: [] } });
    }

    const notes = await db.note.findMany({ where: { workspaceId: workspace.id } });
    const tasks = await db.task.findMany({ where: { workspaceId: workspace.id } });
    const documents = await db.document.findMany({ where: { workspaceId: workspace.id } });

    const backupPayload = {
      version: "1.0.0",
      timestamp: new Date().toISOString(),
      user: { id: user.userId, email: user.email },
      workspace,
      notes,
      tasks,
      documents,
    };

    logger.info("System Backup Created", { userId: user.userId, notesCount: notes.length, tasksCount: tasks.length });

    return NextResponse.json({
      success: true,
      backup: backupPayload,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to create backup" },
      { status: error.status || 500 }
    );
  }
}
