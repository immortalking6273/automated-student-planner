import bcrypt from "bcryptjs";
import { env } from "../env";

export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(env.PASSWORD_SALT_ROUNDS);
  return bcrypt.hash(password, salt);
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}
