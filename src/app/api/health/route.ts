import { NextResponse } from "next/server";
import { checkDatabaseConnection } from "@/lib/db";
import { env } from "@/lib/env";

export async function GET() {
  const dbConnected = await checkDatabaseConnection();
  const timestamp = new Date().toISOString();

  return NextResponse.json(
    {
      status: dbConnected ? "healthy" : "degraded",
      timestamp,
      environment: env.NODE_ENV,
      services: {
        database: dbConnected ? "connected" : "disconnected",
        aiProvider: "groq",
        groqModel: env.GROQ_MODEL,
      },
    },
    { status: dbConnected ? 200 : 503 }
  );
}
