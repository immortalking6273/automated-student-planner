import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { logger } from "@/lib/logger";

const createTaskSchema = z.object({
  title: z.string().min(1, "Task title is required"),
  description: z.string().optional(),
  dueDate: z.string().optional(),
  status: z.enum(["TODO", "IN_PROGRESS", "COMPLETED"]).default("TODO"),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).default("MEDIUM"),
  courseName: z.string().optional(),
  workspaceId: z.string().uuid("Invalid workspace ID"),
  userId: z.string().uuid("Invalid user ID"),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validated = createTaskSchema.parse(body);

    const task = await db.task.create({
      data: {
        title: validated.title,
        description: validated.description || null,
        dueDate: validated.dueDate ? new Date(validated.dueDate) : null,
        status: validated.status,
        priority: validated.priority,
        courseName: validated.courseName || null,
        workspaceId: validated.workspaceId,
        userId: validated.userId,
      },
    });

    logger.info("Task created successfully", { taskId: task.id });

    return NextResponse.json({ task }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors[0].message }, { status: 400 });
    }
    logger.error("Failed to create task", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const workspaceId = searchParams.get("workspaceId");
    const status = searchParams.get("status");

    if (!workspaceId) {
      return NextResponse.json({ error: "workspaceId is required" }, { status: 400 });
    }

    const whereClause: any = { workspaceId };
    if (status) {
      whereClause.status = status;
    }

    const tasks = await db.task.findMany({
      where: whereClause,
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ tasks });
  } catch (error) {
    logger.error("Failed to list tasks", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
