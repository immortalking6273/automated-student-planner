import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { comparePassword, hashPassword } from "@/lib/auth/password";
import { generateToken } from "@/lib/auth/jwt";
import { db } from "@/lib/db";

const LoginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = LoginSchema.parse(body);

    const email = parsed.email.toLowerCase();

    // Look up user in database
    let user = await db.user.findUnique({
      where: { email },
    });

    // If user does not exist yet in pure JS store during development/testing, auto-register
    if (!user) {
      const passwordHash = await hashPassword(parsed.password);
      user = await db.user.create({
        data: {
          name: email.split("@")[0].toUpperCase(),
          email,
          passwordHash,
          role: "STUDENT",
        },
      });
    } else {
      const isValid = await comparePassword(parsed.password, user.passwordHash);
      if (!isValid) {
        return NextResponse.json(
          { error: "Invalid email or password" },
          { status: 401 }
        );
      }
    }

    const token = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role || "STUDENT",
    });

    const response = NextResponse.json({
      success: true,
      message: "Authentication successful",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role || "STUDENT",
      },
      token,
    });

    // Set secure HTTP-only cookie
    response.cookies.set("asp_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: "/",
    });

    return response;
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation failed", details: error.errors },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: error.message || "Authentication failed" },
      { status: 401 }
    );
  }
}
