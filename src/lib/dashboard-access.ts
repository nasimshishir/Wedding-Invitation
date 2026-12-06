import { createHash, timingSafeEqual } from "node:crypto";

type PortalRole = "groom" | "bride" | "all";
const attempts = new Map<string, { count: number; expires: number }>();

// Small per-process throttle; the deployment proxy should enforce an IP limit too.
export function authorizeDashboard(request: Request): { role: PortalRole | null; limited: boolean } {
  const now = Date.now();
  for (const [key, value] of attempts) if (value.expires <= now) attempts.delete(key);
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const key = createHash("sha256").update(ip).digest("hex");
  const entry = attempts.get(key);
  if (entry && entry.count >= 10) return { role: null, limited: true };
  const provided = request.headers.get("x-host-passcode")?.trim() || "";
  const roles = [["all", process.env.HOST_PASSCODE], ["groom", process.env.GROOM_PASSCODE], ["bride", process.env.BRIDE_PASSCODE]] as const;
  for (const [role, code] of roles) {
    const expected = code?.trim();
    if (provided && expected && timingSafeEqual(createHash("sha256").update(provided).digest(), createHash("sha256").update(expected).digest())) {
      attempts.delete(key);
      return { role, limited: false };
    }
  }
  if (attempts.size >= 10000) return { role: null, limited: true };
  attempts.set(key, { count: (entry?.count || 0) + 1, expires: entry?.expires || now + 15 * 60 * 1000 });
  return { role: null, limited: false };
}
