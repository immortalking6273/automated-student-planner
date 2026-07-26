import { NextRequest, NextResponse } from "next/server";
import { authenticateRequest } from "@/lib/auth/middleware";
import { db } from "@/lib/db";
import { hashPassword } from "@/lib/auth/password";
import { logger } from "@/lib/logger";

export async function GET(req: NextRequest) {
  try {
    const userPayload = authenticateRequest(req);

    const user = await db.user.findUnique({
      where: { id: userPayload.userId },
    });

    if (!user) {
      return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });
    }

    const { passwordHash, ...safeUser } = user;
    return NextResponse.json({ success: true, user: safeUser });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch profile" },
      { status: error.status || 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const userPayload = authenticateRequest(req);
    const body = await req.json();
    const { fullName, email, password } = body;

    const updateData: Record<string, any> = {};
    if (fullName) updateData.fullName = fullName;
    if (email) updateData.email = email.toLowerCase();
    if (password) updateData.passwordHash = await hashPassword(password);

    const updatedUser = await db.user.update({
      where: { id: userPayload.userId },
      data: updateData,
    });

    logger.info("User Profile Updated", { userId: userPayload.userId });

    const { passwordHash, ...safeUser } = updatedUser;
    return NextResponse.json({ success: true, user: safeUser });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to update profile" },
      { status: error.status || 500 }
    );
  }
}
