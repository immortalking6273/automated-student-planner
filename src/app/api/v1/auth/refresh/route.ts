import { NextResponse } from "next/server";
import { verifyRefreshToken, generateToken, generateRefreshToken } from "@/lib/auth/jwt";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { refreshToken } = body;

    if (!refreshToken) {
      return NextResponse.json(
        { success: false, error: "Refresh token is required" },
        { status: 400 }
      );
    }

    const payload = verifyRefreshToken(refreshToken);

    const newAccessToken = generateToken({
      userId: payload.userId,
      email: payload.email,
      role: payload.role,
    });

    const newRefreshToken = generateRefreshToken({
      userId: payload.userId,
      email: payload.email,
      role: payload.role,
    });

    return NextResponse.json({
      success: true,
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Invalid refresh token" },
      { status: 401 }
    );
  }
}
