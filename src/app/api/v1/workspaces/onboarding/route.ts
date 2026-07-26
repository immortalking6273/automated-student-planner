import { NextRequest, NextResponse } from "next/server";
import { authenticateRequest } from "@/lib/auth/middleware";
import { db } from "@/lib/db";
import { logger } from "@/lib/logger";

export async function POST(req: NextRequest) {
  try {
    const user = authenticateRequest(req);
    const body = await req.json();
    const { name = "My Personal Workspace", description } = body;

    const workspace = await db.workspace.create({
      data: {
        name,
        description: description || "Personal student workspace created during onboarding",
        ownerId: user.userId,
      },
    });

    // Create default starter folder
    await db.folder.create({
      data: {
        name: "General Notes",
        workspaceId: workspace.id,
      },
    });

    logger.info("Workspace Onboarding Complete", { userId: user.userId, workspaceId: workspace.id });

    return NextResponse.json({
      success: true,
      workspace,
      message: "First workspace and default folders created successfully",
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed onboarding workspace creation" },
      { status: error.status || 500 }
    );
  }
}
