import crypto from "crypto";

interface OTPRecord {
  email: string;
  otp: string;
  expiresAt: number;
}

const otpStore = new Map<string, OTPRecord>();

export function generateOTP(email: string): string {
  // Generate 6-digit numeric OTP
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const expiresAt = Date.now() + 15 * 60 * 1000; // 15 minutes validity

  otpStore.set(email.toLowerCase(), {
    email: email.toLowerCase(),
    otp,
    expiresAt,
  });

  return otp;
}

export function verifyOTP(email: string, otpInput: string): boolean {
  const record = otpStore.get(email.toLowerCase());
  if (!record) return false;

  if (Date.now() > record.expiresAt) {
    otpStore.delete(email.toLowerCase());
    return false;
  }

  if (record.otp === otpInput.trim()) {
    otpStore.delete(email.toLowerCase());
    return true;
  }

  return false;
}
