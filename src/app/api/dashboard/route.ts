import { NextResponse } from "next/server";
import {
  computeDashboardSummary,
  createOrUpdateGuest,
  isGoogleSheetsConnected,
  listGuests,
} from "@/lib/guest-store";
import { authorizeDashboard } from "@/lib/dashboard-access";
import { inviteToken } from "@/lib/invite-access";
import type { GuestSide } from "@/types/guest";

export async function GET(request: Request) {
  const { role, limited } = authorizeDashboard(request);
  if (!role) {
    return NextResponse.json(
      { ok: false, error: limited ? "Too many attempts. Please try again later." : "Invalid passcode" },
      { status: limited ? 429 : 401 }
    );
  }

  try {
    const sideFilter: GuestSide | undefined =
      role === "all" ? undefined : role;
    const guests = await listGuests(sideFilter);
    const summary = computeDashboardSummary(guests);
    return NextResponse.json({
      ok: true,
      role,
      mode: isGoogleSheetsConnected() ? "google-sheets" : "local-demo",
      guests: guests.map((guest) => ({ ...guest, inviteToken: inviteToken(guest.slug) })),
      summary,
    });
  } catch (error) {
    console.error("Failed to load dashboard:", error);
    return NextResponse.json(
      { ok: false, error: "Failed to load guest list" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const { role, limited } = authorizeDashboard(request);
  if (!role) {
    return NextResponse.json(
      { ok: false, error: limited ? "Too many attempts. Please try again later." : "Invalid passcode" },
      { status: limited ? 429 : 401 }
    );
  }

  try {
    const body = (await request.json()) as {
      slug?: string;
      displayName?: string;
      side?: GuestSide;
      maxSeats?: number;
    };

    if (typeof body.slug !== "string" || typeof body.displayName !== "string" || !body.slug.trim() || !body.displayName.trim() || body.slug.length > 100 || body.displayName.length > 200 || (body.maxSeats !== undefined && (!Number.isInteger(body.maxSeats) || body.maxSeats < 1 || body.maxSeats > 20))) {
      return NextResponse.json(
        { ok: false, error: "Slug and display name are required" },
        { status: 400 }
      );
    }

    // Lock the side & addedBy tag to the logged-in passcode so Groom/Bride families
    // always write to their own spreadsheet and identify whose guest it is.
    const side: GuestSide =
      role === "groom"
        ? "groom"
        : role === "bride"
        ? "bride"
        : body.side === "bride"
        ? "bride"
        : "groom";

    const addedBy =
      role === "groom"
        ? "Groom's Side"
        : role === "bride"
        ? "Bride's Side"
        : `Host (${side === "bride" ? "Bride" : "Groom"}'s Side)`;

    const guest = await createOrUpdateGuest({
      slug: body.slug,
      displayName: body.displayName,
      side,
      maxSeats: Number(body.maxSeats ?? 1) || 1,
      addedBy,
    });

    return NextResponse.json({ ok: true, guest });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to save guest";
    return NextResponse.json({ ok: false, error: message }, { status: 400 });
  }
}
