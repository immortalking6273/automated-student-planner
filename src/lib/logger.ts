import { env } from "./env";

export type LogLevel = "debug" | "info" | "warn" | "error";

const LOG_LEVELS: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

class LoggerService {
  private currentLevel: number;

  constructor() {
    this.currentLevel = LOG_LEVELS[env.LOG_LEVEL] ?? 1;
  }

  private shouldLog(level: LogLevel): boolean {
    return LOG_LEVELS[level] >= this.currentLevel;
  }

  private formatMessage(level: LogLevel, message: string, context?: Record<string, unknown>): string {
    const timestamp = new Date().toISOString();
    const contextStr = context ? ` ${JSON.stringify(context)}` : "";
    return `[${timestamp}] [${level.toUpperCase()}]: ${message}${contextStr}`;
  }

  public debug(message: string, context?: Record<string, unknown>): void {
    if (this.shouldLog("debug")) {
      console.debug(this.formatMessage("debug", message, context));
    }
  }

  public info(message: string, context?: Record<string, unknown>): void {
    if (this.shouldLog("info")) {
      console.info(this.formatMessage("info", message, context));
    }
  }

  public warn(message: string, context?: Record<string, unknown>): void {
    if (this.shouldLog("warn")) {
      console.warn(this.formatMessage("warn", message, context));
    }
  }

  public error(message: string, error?: Error | unknown, context?: Record<string, unknown>): void {
    if (this.shouldLog("error")) {
      const errDetails = error instanceof Error ? { name: error.name, message: error.message, stack: error.stack } : { error };
      console.error(this.formatMessage("error", message, { ...context, ...errDetails }));
    }
  }
}

export const logger = new LoggerService();
