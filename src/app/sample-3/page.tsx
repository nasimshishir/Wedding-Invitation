import type { Metadata } from "next";
import { HoludInvitation } from "@/components/HoludInvitation";

export const metadata: Metadata = {
  title: "Sample 3 — The Marigold Courtyard",
  description: "A joyful illustrated Holud invitation with marigolds, music and a little magic.",
};

export default function ThirdSamplePage() {
  return <HoludInvitation />;
}
