import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import type {
  DashboardSummary,
  GuestRecord,
  GuestSide,
  GuestStatus,
} from "@/types/guest";

const DATA_FILE = path.join(process.cwd(), "data", "guests.json");

const globalForDemo = globalThis as unknown as {
  __weddingDemoGuests?: GuestRecord[];
};

interface SideEndpoint {
  side: GuestSide;
  url: string;
}

function getConfiguredEndpoints(): SideEndpoint[] {
  const groomUrl = process.env.GOOGLE_SCRIPT_URL_GROOM?.trim();
  const brideUrl = process.env.GOOGLE_SCRIPT_URL_BRIDE?.trim();
  const endpoints: SideEndpoint[] = [];

  if (groomUrl) endpoints.push({ side: "groom", url: groomUrl });
  if (brideUrl) endpoints.push({ side: "bride", url: brideUrl });

  if (endpoints.length === 0) {
    const legacyUrl = process.env.GOOGLE_SCRIPT_URL?.trim();
    if (legacyUrl) endpoints.push({ side: "groom", url: legacyUrl });
  }

  return endpoints;
}

function getEndpointForSide(side: GuestSide): string | null {
  const endpoints = getConfiguredEndpoints();
  const match = endpoints.find((ep) => ep.side === side);
  if (match) return match.url;
  return process.env.GOOGLE_SCRIPT_URL?.trim() || null;
}

export function isGoogleSheetsConnected(): boolean {
  return getConfiguredEndpoints().length > 0;
}

async function readLocalGuests(): Promise<GuestRecord[]> {
  if (globalForDemo.__weddingDemoGuests) {
    return structuredClone(globalForDemo.__weddingDemoGuests);
  }
  try {
    const raw = await fs.readFile(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw) as GuestRecord[];
    const list = Array.isArray(parsed) ? parsed : [];
    globalForDemo.__weddingDemoGuests = list;
    return structuredClone(list);
  } catch {
    return [];
  }
}

async function writeLocalGuests(guests: GuestRecord[]): Promise<void> {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Connect Google Sheets to save responses in production.");
  }
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  const tempFile = `${DATA_FILE}.${randomUUID()}.tmp`;
  try {
    await fs.writeFile(tempFile, JSON.stringify(guests, null, 2) + "\n", "utf8");
    await fs.rename(tempFile, DATA_FILE);
    globalForDemo.__weddingDemoGuests = structuredClone(guests);
  } finally {
    await fs.unlink(tempFile).catch(() => {});
  }
}

// Serialize read/modify/write transactions in the local development process.
let localMutation: Promise<unknown> = Promise.resolve();
function serializeLocal<T>(operation: () => Promise<T>): Promise<T> {
  if (isGoogleSheetsConnected()) return operation();
  const result = localMutation.then(operation);
  localMutation = result.catch(() => {});
  return result;
}

function normalizeGuest(
  raw: Partial<GuestRecord>,
  forcedSide?: GuestSide
): GuestRecord {
  const side: GuestSide =
    forcedSide ?? (raw.side === "bride" ? "bride" : "groom");
  const maxSeats = Math.max(1, Number(raw.maxSeats ?? 1) || 1);
  const validStatuses: GuestStatus[] = [
    "Not Opened",
    "Opened",
    "Attending",
    "Declined",
  ];
  const status: GuestStatus = validStatuses.includes(raw.status as GuestStatus)
    ? (raw.status as GuestStatus)
    : "Not Opened";

  return {
    slug: String(raw.slug ?? "").trim().toLowerCase(),
    displayName: String(raw.displayName ?? "Honored Guest").trim(),
    side,
    maxSeats,
    status,
    openedAt: raw.openedAt ? String(raw.openedAt) : null,
    openCount: Math.max(0, Number(raw.openCount ?? 0) || 0),
    attendingCount: Math.max(
      0,
      Math.min(maxSeats, Number(raw.attendingCount ?? 0) || 0)
    ),
    respondedAt: raw.respondedAt ? String(raw.respondedAt) : null,
    message: raw.message ? String(raw.message) : "",
    phone: raw.phone ? String(raw.phone) : "",
    addedBy: raw.addedBy
      ? String(raw.addedBy)
      : side === "bride"
      ? "Bride's Side"
      : "Groom's Side",
  };
}

async function callAppsScriptGet<T>(scriptUrl: string, params: Record<string, string>): Promise<T> {
  return callAppsScriptPost<T>(scriptUrl, params);
}

async function callAppsScriptPost<T>(
  scriptUrl: string,
  payload: Record<string, unknown>
): Promise<T> {
  const apiKey = process.env.GOOGLE_SCRIPT_SECRET?.trim();
  if (!apiKey) throw new Error("Set GOOGLE_SCRIPT_SECRET to connect Google Sheets.");
  const res = await fetch(scriptUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...payload, apiKey }),
    signal: AbortSignal.timeout(15000),
    redirect: "follow",
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Google Script POST failed (${res.status})`);
  }
  const data = await res.json();
  if (data.error) throw new Error(String(data.error));
  return data as T;
}

async function resolveRemoteGuestEndpoint(
  slug: string
): Promise<{ endpoint: SideEndpoint; guest: GuestRecord } | null> {
  const endpoints = getConfiguredEndpoints();
  const results = await Promise.all(
    endpoints.map(async (ep) => {
      const data = await callAppsScriptGet<{ guest: GuestRecord | null }>(
        ep.url, { action: "getGuest", slug }
      );
      return data.guest ? { endpoint: ep, guest: normalizeGuest(data.guest, ep.side) } : null;
    })
  );
  if (results.filter(Boolean).length > 1) {
    throw new Error("Duplicate invitation slug across family spreadsheets. Choose unique slugs.");
  }

  return results.find((r) => r !== null) ?? null;
}

export async function getGuestBySlug(slug: string): Promise<GuestRecord | null> {
  const normalizedSlug = slug.trim().toLowerCase();
  if (!normalizedSlug) return null;

  if (isGoogleSheetsConnected()) {
    const resolved = await resolveRemoteGuestEndpoint(normalizedSlug);
    return resolved ? resolved.guest : null;
  }

  const guests = await readLocalGuests();
  const found = guests.find((g) => g.slug.toLowerCase() === normalizedSlug);
  return found ? normalizeGuest(found) : null;
}

export async function listGuests(sideFilter?: GuestSide): Promise<GuestRecord[]> {
  if (isGoogleSheetsConnected()) {
    const endpoints = getConfiguredEndpoints().filter(
      (ep) => !sideFilter || ep.side === sideFilter
    );
    const lists = await Promise.all(
      endpoints.map(async (ep) => {
        const data = await callAppsScriptGet<{ guests: GuestRecord[] }>(
          ep.url,
          { action: "listGuests" }
        );
        return (data.guests ?? []).map((g) => normalizeGuest(g, ep.side));
      })
    );
    return lists.flat();
  }

  const guests = await readLocalGuests();
  return guests
    .map((g) => normalizeGuest(g))
    .filter((g) => !sideFilter || g.side === sideFilter);
}

async function trackGuestOpenInternal(
  slug: string
): Promise<GuestRecord | null> {
  const normalizedSlug = slug.trim().toLowerCase();
  if (!normalizedSlug) return null;

  if (isGoogleSheetsConnected()) {
    const resolved = await resolveRemoteGuestEndpoint(normalizedSlug);
    if (!resolved) return null;

    const data = await callAppsScriptPost<{ guest: GuestRecord | null }>(
      resolved.endpoint.url,
      {
        action: "trackOpen",
        slug: normalizedSlug,
        timestamp: new Date().toISOString(),
      }
    );
    return data.guest ? normalizeGuest(data.guest, resolved.endpoint.side) : null;
  }

  const guests = await readLocalGuests();
  const idx = guests.findIndex((g) => g.slug.toLowerCase() === normalizedSlug);
  if (idx === -1) return null;

  const current = normalizeGuest(guests[idx]);
  const now = new Date().toISOString();
  const updated: GuestRecord = {
    ...current,
    openedAt: current.openedAt ?? now,
    openCount: current.openCount + 1,
    status: current.status === "Not Opened" ? "Opened" : current.status,
  };

  guests[idx] = updated;
  await writeLocalGuests(guests);
  return updated;
}

async function submitGuestRsvpInternal(input: {
  slug: string;
  attending: boolean;
  attendingCount: number;
  message?: string;
  phone?: string;
}): Promise<GuestRecord | null> {
  const normalizedSlug = input.slug.trim().toLowerCase();
  if (!normalizedSlug) return null;

  if (isGoogleSheetsConnected()) {
    const resolved = await resolveRemoteGuestEndpoint(normalizedSlug);
    if (!resolved) return null;

    const data = await callAppsScriptPost<{ guest: GuestRecord | null }>(
      resolved.endpoint.url,
      {
        action: "submitRsvp",
        slug: normalizedSlug,
        attending: input.attending,
        attendingCount: input.attendingCount,
        message: input.message ?? "",
        phone: input.phone ?? "",
        timestamp: new Date().toISOString(),
      }
    );
    return data.guest ? normalizeGuest(data.guest, resolved.endpoint.side) : null;
  }

  const guests = await readLocalGuests();
  const idx = guests.findIndex((g) => g.slug.toLowerCase() === normalizedSlug);
  if (idx === -1) return null;

  const current = normalizeGuest(guests[idx]);
  const now = new Date().toISOString();
  const clampedCount = input.attending
    ? Math.max(1, Math.min(current.maxSeats, Math.round(input.attendingCount)))
    : 0;

  const updated: GuestRecord = {
    ...current,
    openedAt: current.openedAt ?? now,
    status: input.attending ? "Attending" : "Declined",
    attendingCount: clampedCount,
    respondedAt: now,
    message: (input.message ?? "").trim(),
    phone: (input.phone ?? "").trim(),
  };

  guests[idx] = updated;
  await writeLocalGuests(guests);
  return updated;
}

async function createOrUpdateGuestInternal(input: {
  slug: string;
  displayName: string;
  side: GuestSide;
  maxSeats: number;
  addedBy?: string;
}): Promise<GuestRecord> {
  const normalizedSlug = input.slug
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");

  if (!normalizedSlug) {
    throw new Error("Please provide a valid URL slug (letters, numbers, hyphens).");
  }

  const maxSeats = Math.max(1, Math.min(20, Math.round(input.maxSeats || 1)));
  const addedBy =
    input.addedBy?.trim() ||
    (input.side === "bride" ? "Bride's Side" : "Groom's Side");

  if (isGoogleSheetsConnected()) {
    const existing = await resolveRemoteGuestEndpoint(normalizedSlug);
    if (existing && existing.guest.side !== input.side) throw new Error("That invitation slug belongs to the other family. Choose a unique slug.");
    const targetUrl = getEndpointForSide(input.side);
    if (!targetUrl) {
      throw new Error(`No Google Script URL configured for ${input.side} side.`);
    }
    const data = await callAppsScriptPost<{ guest: GuestRecord }>(targetUrl, {
      action: "upsertGuest",
      slug: normalizedSlug,
      displayName: input.displayName.trim(),
      side: input.side,
      maxSeats,
      addedBy,
    });
    return normalizeGuest(data.guest, input.side);
  }

  const guests = await readLocalGuests();
  const idx = guests.findIndex((g) => g.slug.toLowerCase() === normalizedSlug);

  if (idx >= 0) {
    const existing = normalizeGuest(guests[idx]);
    if (existing.side !== input.side) throw new Error("That invitation slug belongs to the other family. Choose a unique slug.");
    const updated: GuestRecord = {
      ...existing,
      displayName: input.displayName.trim(),
      side: input.side,
      maxSeats,
      attendingCount: Math.min(existing.attendingCount, maxSeats),
      addedBy,
    };
    guests[idx] = updated;
    await writeLocalGuests(guests);
    return updated;
  }

  const created: GuestRecord = {
    slug: normalizedSlug,
    displayName: input.displayName.trim(),
    side: input.side,
    maxSeats,
    status: "Not Opened",
    openedAt: null,
    openCount: 0,
    attendingCount: 0,
    respondedAt: null,
    message: "",
    phone: "",
    addedBy,
  };
  guests.push(created);
  await writeLocalGuests(guests);
  return created;
}

export function computeDashboardSummary(guests: GuestRecord[]): DashboardSummary {
  return guests.reduce<DashboardSummary>(
    (acc, g) => {
      acc.totalHouseholds += 1;
      acc.totalReservedSeats += g.maxSeats;
      if (g.side === "groom") acc.groomSideHouseholds += 1;
      if (g.side === "bride") acc.brideSideHouseholds += 1;

      if (g.status === "Not Opened") acc.notOpenedCount += 1;
      if (g.status === "Opened") acc.openedNoResponseCount += 1;
      if (g.status === "Declined") acc.declinedHouseholds += 1;
      if (g.status === "Attending") {
        acc.attendingHouseholds += 1;
        acc.totalAttendingGuests += g.attendingCount;
        if (g.side === "groom") acc.groomSideAttendingGuests += g.attendingCount;
        if (g.side === "bride") acc.brideSideAttendingGuests += g.attendingCount;
      }
      return acc;
    },
    {
      totalHouseholds: 0,
      totalReservedSeats: 0,
      notOpenedCount: 0,
      openedNoResponseCount: 0,
      attendingHouseholds: 0,
      declinedHouseholds: 0,
      totalAttendingGuests: 0,
      groomSideAttendingGuests: 0,
      brideSideAttendingGuests: 0,
      groomSideHouseholds: 0,
      brideSideHouseholds: 0,
    }
  );
}

export function trackGuestOpen(...args: Parameters<typeof trackGuestOpenInternal>): ReturnType<typeof trackGuestOpenInternal> {
  return serializeLocal(() => trackGuestOpenInternal(...args));
}

export function submitGuestRsvp(...args: Parameters<typeof submitGuestRsvpInternal>): ReturnType<typeof submitGuestRsvpInternal> {
  return serializeLocal(() => submitGuestRsvpInternal(...args));
}

export function createOrUpdateGuest(...args: Parameters<typeof createOrUpdateGuestInternal>): ReturnType<typeof createOrUpdateGuestInternal> {
  return serializeLocal(() => createOrUpdateGuestInternal(...args));
}
