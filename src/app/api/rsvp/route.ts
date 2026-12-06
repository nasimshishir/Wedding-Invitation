import { canAccessInvite } from "@/lib/invite-access";
import { NextResponse } from "next/server";
import { submitGuestRsvp } from "@/lib/guest-store";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      slug?: string; token?: string;
      attending?: boolean;
      attendingCount?: number;
      message?: string;
      phone?: string;
    };

    const slug = typeof body.slug === "string" ? body.slug.trim() : "";
    if (!slug || slug.length > 100 || !canAccessInvite(slug, body.token)) {
      return NextResponse.json({ ok: false, error: "Invalid invitation link" }, { status: 403 });
    }
    if (!slug || typeof body.attending !== "boolean") {
      return NextResponse.json(
        { ok: false, error: "Missing required RSVP fields" },
        { status: 400 }
      );
    }

    if ((body.attendingCount !== undefined && (!Number.isInteger(body.attendingCount) || body.attendingCount < 0 || body.attendingCount > 20)) || (body.message !== undefined && (typeof body.message !== "string" || body.message.length > 2000)) || (body.phone !== undefined && (typeof body.phone !== "string" || body.phone.length > 50))) {
      return NextResponse.json({ ok: false, error: "Invalid RSVP fields" }, { status: 400 });
    }

    const attendingCount = body.attending
      ? Math.max(1, Number(body.attendingCount ?? 1) || 1)
      : 0;

    const guest = await submitGuestRsvp({
      slug,
      attending: body.attending,
      attendingCount,
      message: body.message ?? "",
      phone: body.phone ?? "",
    });

    if (!guest) {
      return NextResponse.json(
        { ok: false, error: "Guest not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true, guest });
  } catch (error) {
    console.error("Failed to submit RSVP:", error);
    return NextResponse.json(
      { ok: false, error: "Could not save RSVP response" },
      { status: 500 }
    );
  }
}
