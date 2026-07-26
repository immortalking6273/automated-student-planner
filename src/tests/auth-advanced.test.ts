import { describe, it, expect } from "vitest";
import { generateOTP, verifyOTP } from "@/lib/auth/otp";
import { generateToken, generateRefreshToken, verifyRefreshToken } from "@/lib/auth/jwt";

describe("Production Backend Auth Enhancements", () => {
  it("should generate and verify 6-digit numeric OTP for password resets", () => {
    const email = "student.otp@asp.edu";
    const otp = generateOTP(email);

    expect(otp).toBeDefined();
    expect(otp.length).toBe(6);
    expect(/^\d{6}$/.test(otp)).toBe(true);

    const isValid = verifyOTP(email, otp);
    expect(isValid).toBe(true);

    // Second verification should fail as OTP is one-time use
    const reVerify = verifyOTP(email, otp);
    expect(reVerify).toBe(false);
  });

  it("should generate and verify JWT Refresh Tokens", () => {
    const payload = {
      userId: "usr-prod-999",
      email: "prod.user@asp.edu",
      role: "STUDENT",
    };

    const refreshToken = generateRefreshToken(payload);
    expect(refreshToken).toBeDefined();

    const decoded = verifyRefreshToken(refreshToken);
    expect(decoded.userId).toBe(payload.userId);
    expect(decoded.email).toBe(payload.email);
    expect(decoded.type).toBe("refresh");
  });
});
