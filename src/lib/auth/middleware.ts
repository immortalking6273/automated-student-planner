import { NextRequest } from "next/server";
import { verifyToken, TokenPayload } from "./jwt";
import { UnauthorizedError } from "../errors";

export function authenticateRequest(req: NextRequest): TokenPayload {
  let token: string | undefined;

  // Check Authorization Header
  const authHeader = req.headers.get("authorization");
  if (authHeader && authHeader.startsWith("Bearer ")) {
    token = authHeader.split(" ")[1];
  }

  // Fallback to Cookie
  if (!token) {
    const cookieToken = req.cookies.get("asp_token")?.value;
    if (cookieToken) {
      token = cookieToken;
    }
  }

  if (!token) {
    throw new UnauthorizedError("Missing authentication token. Please sign in.");
  }

  return verifyToken(token);
}
