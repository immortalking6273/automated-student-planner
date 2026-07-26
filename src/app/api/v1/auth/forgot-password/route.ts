import { NextResponse } from "next/server";
import { generateOTP } from "@/lib/auth/otp";
import { logger } from "@/lib/logger";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email } = body;

    if (!email) {
      return NextResponse.json(
        { success: false, error: "Email address is required" },
        { status: 400 }
      );
    }

    const otp = generateOTP(email);
    logger.info("Password Reset OTP Generated", { email, otp });

    // Return success response with OTP for developer/test mode
    return NextResponse.json({
      success: true,
      message: "Password reset OTP sent to registered email",
      debugOtp: process.env.NODE_ENV === "development" || process.env.NODE_ENV === "test" ? otp : undefined,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to process forgot password request" },
      { status: 500 }
    );
  }
}
