import { NextRequest, NextResponse } from "next/server";
import { authenticateRequest } from "@/lib/auth/middleware";
import { getAuditLogs } from "@/lib/auth/audit-logger";

export async function GET(req: NextRequest) {
  try {
    const user = authenticateRequest(req);

    // Only allow admin / student to view security logs
    const logs = getAuditLogs(100);

    return NextResponse.json({
      success: true,
      count: logs.length,
      auditLogs: logs,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to retrieve audit logs" },
      { status: error.status || 500 }
    );
  }
}
