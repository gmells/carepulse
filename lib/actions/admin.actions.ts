"use server";

import { createHash, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

const COOKIE = "carepulse-admin";

// The cookie holds a hash of the passkey, never the passkey itself; changing
// ADMIN_PASSKEY signs every admin out.
const sessionValue = (passkey: string) =>
  createHash("sha256").update(`carepulse-admin:${passkey}`).digest("hex");

const sameText = (a: string, b: string) => {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
};

export const verifyAdminPasskey = async (
  passkey: string
): Promise<{ ok: true } | { error: string }> => {
  const expected = process.env.ADMIN_PASSKEY;
  if (!expected) return { error: "Admin access is not configured (set ADMIN_PASSKEY)." };
  if (!sameText(passkey, expected)) return { error: "Invalid passkey. Please try again." };

  (await cookies()).set(COOKIE, sessionValue(expected), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 8,
  });
  return { ok: true };
};

export const isAdmin = async () => {
  const expected = process.env.ADMIN_PASSKEY;
  const value = (await cookies()).get(COOKIE)?.value;
  return Boolean(expected && value && sameText(value, sessionValue(expected)));
};

export const adminLogout = async () => {
  (await cookies()).delete(COOKIE);
};
