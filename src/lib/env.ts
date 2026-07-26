import { z } from "zod";

const envSchema = z.object({
  PORT: z.string().default("3000"),
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  NEXT_PUBLIC_APP_URL: z.string().default("http://localhost:3000"),

  DATABASE_URL: z.string().default("postgresql://asp_user:asp_password@localhost:5432/asp_db?schema=public"),

  JWT_SECRET: z.string().default("asp-super-secret-jwt-key-change-this-in-production-32chars"),
  JWT_EXPIRES_IN: z.string().default("7d"),
  PASSWORD_SALT_ROUNDS: z.string().transform(val => parseInt(val, 10)).default("12"),

  GROQ_API_KEY: z.string().optional(),
  GROQ_MODEL: z.string().default("llama-3.3-70b-versatile"),

  LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),
});

export type Env = z.infer<typeof envSchema>;

function parseEnv(): Env {
  const result = envSchema.safeParse(process.env);
  if (!result.success) {
    console.warn("⚠️ Invalid environment variables, falling back to defaults:", result.error.format());
    return envSchema.parse({});
  }
  return result.data;
}

export const env = parseEnv();
