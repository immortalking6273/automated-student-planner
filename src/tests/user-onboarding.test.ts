import { describe, it, expect } from "vitest";
import { generateToken } from "@/lib/auth/jwt";

describe("User Profile & Workspace Onboarding APIs", () => {
  it("should generate valid access token for onboarding workflows", () => {
    const payload = {
      userId: "usr-onboarding-101",
      email: "newstudent@asp.edu",
      role: "STUDENT",
    };

    const token = generateToken(payload);
    expect(token).toBeDefined();
    expect(typeof token).toBe("string");
  });
});
