import { createHmac, timingSafeEqual } from "node:crypto";

export function inviteToken(slug: string): string {
  const secret = process.env.INVITE_SIGNING_SECRET?.trim();
  if (!secret) {
    if (process.env.NODE_ENV !== "production") return "";
    throw new Error("Set INVITE_SIGNING_SECRET before sharing invitations.");
  }
  return createHmac("sha256", secret).update(slug.trim().toLowerCase()).digest("hex");
}

export function canAccessInvite(slug: string, token: unknown): boolean {
  try {
    const expected = inviteToken(slug);
    if (!expected) return true; // Local development samples only.
    if (typeof token !== "string" || !/^[a-f0-9]{64}$/.test(token)) return false;
    return timingSafeEqual(Buffer.from(expected), Buffer.from(token));
  } catch {
    return false;
  }
}
