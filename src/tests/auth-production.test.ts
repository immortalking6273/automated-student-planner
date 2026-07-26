import { describe, it, expect } from "vitest";
import { recordFailedAttempt, checkLockout, resetFailedAttempts } from "@/lib/auth/account-lockout";
import { checkRateLimit } from "@/lib/auth/rate-limiter";
import { recordAuditEvent, getAuditLogs } from "@/lib/auth/audit-logger";

describe("Production Authentication & Security Hardening", () => {
  it("should trigger Account Lockout after 5 failed login attempts", () => {
    const email = "lockout.test@asp.edu";

    // First 4 failed attempts should not lock account
    for (let i = 1; i <= 4; i++) {
      const status = recordFailedAttempt(email);
      expect(status.isLocked).toBe(false);
      expect(status.remainingAttempts).toBe(5 - i);
    }

    // 5th attempt triggers lockout
    const fifthAttempt = recordFailedAttempt(email);
    expect(fifthAttempt.isLocked).toBe(true);
    expect(fifthAttempt.remainingAttempts).toBe(0);

    // Verification checkLockout function
    const isLocked = checkLockout(email);
    expect(isLocked.isLocked).toBe(true);

    // Reset after success
    resetFailedAttempts(email);
    expect(checkLockout(email).isLocked).toBe(false);
  });

  it("should enforce rate limiting on API request bursts", () => {
    const key = "ip-127-0-0-1";

    // First 3 requests allowed
    for (let i = 0; i < 3; i++) {
      const res = checkRateLimit(key, 3, 60000);
      expect(res.allowed).toBe(true);
    }

    // 4th request blocked by rate limiter
    const blocked = checkRateLimit(key, 3, 60000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
  });

  it("should record and retrieve audit log events", () => {
    recordAuditEvent({
      action: "USER_LOGIN",
      email: "audit.test@asp.edu",
      status: "SUCCESS",
      ip: "127.0.0.1",
    });

    const logs = getAuditLogs(10);
    expect(logs.length).toBeGreaterThan(0);
    const lastLog = logs[logs.length - 1];
    expect(lastLog.action).toBe("USER_LOGIN");
    expect(lastLog.email).toBe("audit.test@asp.edu");
    expect(lastLog.status).toBe("SUCCESS");
  });
});
