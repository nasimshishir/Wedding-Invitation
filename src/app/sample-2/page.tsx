import type { Metadata } from "next";
import { CinematicInvitation } from "@/components/CinematicInvitation";

export const metadata: Metadata = {
  title: "Sample 2 — The Burgundy Garden",
  description: "A cinematic floral wedding invitation with an unfolding envelope and a courtyard in motion.",
};

export default function SecondSamplePage() {
  return <CinematicInvitation />;
}
