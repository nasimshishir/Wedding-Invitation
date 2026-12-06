import type { Metadata } from "next";
import { EmbroideredReferenceInvitation } from "@/components/EmbroideredReferenceInvitation";

export const metadata: Metadata = {
  title: "Sample 4 — Sage Embroidered Invitation",
  description: "An embroidered sage wedding invitation with a gatefold opening, pearls and floral illustrations.",
};

export default function FourthSamplePage() {
  return <EmbroideredReferenceInvitation />;
}
