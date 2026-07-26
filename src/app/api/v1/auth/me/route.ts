import { NextRequest, NextResponse } from "next/server";
import { authenticateRequest } from "@/lib/auth/middleware";

export async function GET(req: NextRequest) {
  try {
    const payload = authenticateRequest(req);

    return NextResponse.json({
      success: true,
      user: {
        id: payload.userId,
        email: payload.email,
        name: payload.email.split("@")[0].toUpperCase(),
        role: payload.role || "STUDENT",
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Unauthorized" },
      { status: 401 }
    );
  }
}
