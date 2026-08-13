import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "tameng_admin";

const SALT = process.env.ADMIN_SALT ?? "tameng-default-salt";

function expectedToken(): string | null {
  const passcode = process.env.ADMIN_PASSCODE;
  if (!passcode) return null;
  return createHash("sha256").update(`${passcode}:${SALT}`).digest("hex");
}

export function hashPasscode(input: string): { ok: boolean; token?: string } {
  const passcode = process.env.ADMIN_PASSCODE;
  if (!passcode) return { ok: false };

  const inputBuf = Buffer.from(input);
  const passBuf = Buffer.from(passcode);
  if (inputBuf.length !== passBuf.length || !timingSafeEqual(inputBuf, passBuf)) {
    return { ok: false };
  }

  return { ok: true, token: expectedToken() ?? undefined };
}

export async function isAdminAuthed(): Promise<boolean> {
  const token = expectedToken();
  if (!token) return false;
  const value = (await cookies()).get(ADMIN_COOKIE)?.value;
  return value === token;
}
