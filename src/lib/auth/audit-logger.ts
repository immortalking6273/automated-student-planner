import { logger } from "../logger";

export interface AuditEvent {
  action: string;
  userId?: string;
  email?: string;
  ip?: string;
  userAgent?: string;
  status: "SUCCESS" | "FAILURE" | "LOCKOUT";
  details?: Record<string, any>;
  timestamp?: string;
}

const auditLogs: AuditEvent[] = [];

export function recordAuditEvent(event: AuditEvent): void {
  const fullEvent = {
    ...event,
    timestamp: new Date().toISOString(),
  };

  auditLogs.push(fullEvent);
  logger.info(`[AUDIT] ${event.action} - ${event.status}`, fullEvent);
}

export function getAuditLogs(limit: number = 50): AuditEvent[] {
  return auditLogs.slice(-limit);
}
