import { NextRequest, NextResponse } from "next/server";
import { verifyOTP } from "@/lib/auth/otp";
import { recordAuditEvent } from "@/lib/auth/audit-logger";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, otp } = body;

    if (!email || !otp) {
      return NextResponse.json(
        { success: false, error: "Email and verification OTP are required" },
        { status: 400 }
      );
    }

    const isValid = verifyOTP(email, otp);
    if (!isValid) {
      recordAuditEvent({
        action: "EMAIL_VERIFICATION",
        email,
        status: "FAILURE",
        details: { reason: "Invalid OTP" },
      });
      return NextResponse.json(
        { success: false, error: "Invalid or expired verification code" },
        { status: 400 }
      );
    }

    recordAuditEvent({
      action: "EMAIL_VERIFICATION",
      email,
      status: "SUCCESS",
    });

    return NextResponse.json({
      success: true,
      message: "Email address verified successfully",
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Email verification failed" },
      { status: 500 }
    );
  }
}
