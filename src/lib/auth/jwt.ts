import jwt from "jsonwebtoken";
import { env } from "../env";
import { UnauthorizedError } from "../errors";

export interface TokenPayload {
  userId: string;
  email: string;
  role: string;
  type?: "access" | "refresh";
}

export function generateToken(payload: TokenPayload): string {
  return jwt.sign({ ...payload, type: "access" }, env.JWT_SECRET, {
    expiresIn: "1h",
  });
}

export function generateRefreshToken(payload: TokenPayload): string {
  return jwt.sign({ ...payload, type: "refresh" }, env.JWT_SECRET, {
    expiresIn: "30d",
  });
}

export function verifyToken(token: string): TokenPayload {
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as TokenPayload;
    return decoded;
  } catch (error) {
    throw new UnauthorizedError("Invalid or expired authentication token");
  }
}

export function verifyRefreshToken(token: string): TokenPayload {
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as TokenPayload;
    if (decoded.type !== "refresh") {
      throw new UnauthorizedError("Invalid token type for refresh");
    }
    return decoded;
  } catch (error) {
    throw new UnauthorizedError("Invalid or expired refresh token");
  }
}
