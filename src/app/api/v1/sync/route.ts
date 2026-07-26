import { NextRequest, NextResponse } from "next/server";
import { authenticateRequest } from "@/lib/auth/middleware";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const user = authenticateRequest(req);
    const body = await req.json();

    const workspace = await db.workspace.findFirst({
      where: { ownerId: user.userId },
    });

    if (!workspace) {
      return NextResponse.json({ success: true, serverTimestamp: Date.now(), data: { notes: [], tasks: [] } });
    }

    const notes = await db.note.findMany({
      where: { workspaceId: workspace.id },
    });

    const tasks = await db.task.findMany({
      where: { workspaceId: workspace.id },
    });

    return NextResponse.json({
      success: true,
      serverTimestamp: Date.now(),
      data: {
        notes,
        tasks,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Synchronization failed" },
      { status: error.status || 500 }
    );
  }
}
