interface LockoutRecord {
  attempts: number;
  lockedUntil: number | null;
}

const lockoutStore = new Map<string, LockoutRecord>();

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000; // 15 minutes

export function recordFailedAttempt(identifier: string): { isLocked: boolean; remainingAttempts: number; lockedUntil?: number } {
  const key = identifier.toLowerCase();
  const current = lockoutStore.get(key) || { attempts: 0, lockedUntil: null };

  // Check if currently locked out
  if (current.lockedUntil && Date.now() < current.lockedUntil) {
    return { isLocked: true, remainingAttempts: 0, lockedUntil: current.lockedUntil };
  }

  // Reset if previous lock expired
  if (current.lockedUntil && Date.now() >= current.lockedUntil) {
    current.attempts = 0;
    current.lockedUntil = null;
  }

  current.attempts += 1;

  if (current.attempts >= MAX_FAILED_ATTEMPTS) {
    current.lockedUntil = Date.now() + LOCKOUT_DURATION_MS;
    lockoutStore.set(key, current);
    return { isLocked: true, remainingAttempts: 0, lockedUntil: current.lockedUntil };
  }

  lockoutStore.set(key, current);
  return { isLocked: false, remainingAttempts: MAX_FAILED_ATTEMPTS - current.attempts };
}

export function checkLockout(identifier: string): { isLocked: boolean; lockedUntil?: number } {
  const key = identifier.toLowerCase();
  const current = lockoutStore.get(key);
  if (!current || !current.lockedUntil) return { isLocked: false };

  if (Date.now() < current.lockedUntil) {
    return { isLocked: true, lockedUntil: current.lockedUntil };
  }

  // Clear expired lockout
  lockoutStore.delete(key);
  return { isLocked: false };
}

export function resetFailedAttempts(identifier: string): void {
  lockoutStore.delete(identifier.toLowerCase());
}
