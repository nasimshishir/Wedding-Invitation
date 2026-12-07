import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { InvitationCard } from "@/components/InvitationCard";
import type { GuestRecord } from "@/types/guest";

export const dynamicParams = false;
export function generateStaticParams() {
  return [{ side: "groom" }, { side: "bride" }];
}
export async function generateMetadata({ params }: { params: Promise<{ side: string }> }): Promise<Metadata> {
  const { side } = await params;
  return { title: `Original ${side === "bride" ? "Bride" : "Groom"}’s Side — Invitation Sample` };
}
export default async function OriginalSample({ params }: { params: Promise<{ side: string }> }) {
  const { side } = await params;
  if (side !== "bride" && side !== "groom") notFound();
  const guest: GuestRecord = {
    slug: `sample-${side}`, displayName: "Our Dear Family & Friends", side,
    maxSeats: 4, status: "Not Opened", openedAt: null, openCount: 0,
    attendingCount: 0, respondedAt: null, message: "", phone: "",
  };
  return <InvitationCard initialGuest={guest} previewMode />;
}
