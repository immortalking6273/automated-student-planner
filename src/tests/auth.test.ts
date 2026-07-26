import { describe, it, expect } from "vitest";
import { generateToken, verifyToken } from "../lib/auth/jwt";
import { hashPassword, comparePassword } from "../lib/auth/password";

describe("Authentication Foundation", () => {
  it("should hash and verify passwords correctly", async () => {
    const rawPassword = "StudentSecret123!";
    const hashed = await hashPassword(rawPassword);

    expect(hashed).not.toBe(rawPassword);
    const isValid = await comparePassword(rawPassword, hashed);
    expect(isValid).toBe(true);

    const isInvalid = await comparePassword("WrongPassword", hashed);
    expect(isInvalid).toBe(false);
  }, 15000);

  it("should generate and verify JWT tokens correctly", () => {
    const payload = {
      userId: "user-123-abc",
      email: "test@student.edu",
      role: "STUDENT",
    };

    const token = generateToken(payload);
    expect(typeof token).toBe("string");

    const decoded = verifyToken(token);
    expect(decoded.userId).toBe(payload.userId);
    expect(decoded.email).toBe(payload.email);
    expect(decoded.role).toBe(payload.role);
  });
});
