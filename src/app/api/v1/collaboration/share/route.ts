import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { logger } from "@/lib/logger";

const shareSchema = z.object({
  workspaceId: z.string().uuid("Invalid workspace ID"),
  email: z.string().email("Invalid user email"),
  accessLevel: z.enum(["VIEWER", "EDITOR", "OWNER"]).default("VIEWER"),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validated = shareSchema.parse(body);

    const targetUser = await db.user.findUnique({
      where: { email: validated.email },
    });

    if (!targetUser) {
      return NextResponse.json({ error: "User with this email not found" }, { status: 404 });
    }

    const collaborator = await db.collaborator.create({
      data: {
        workspaceId: validated.workspaceId,
        userId: targetUser.id,
        accessLevel: validated.accessLevel,
      },
    });

    logger.info("Workspace shared with collaborator", { workspaceId: validated.workspaceId, userId: targetUser.id });

    return NextResponse.json({ collaborator, message: `Workspace shared with ${validated.email}` }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors[0].message }, { status: 400 });
    }
    logger.error("Failed to share workspace", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
