import type { Metadata } from "next";
import { PdfInvitation } from "@/components/PdfInvitation";

export const metadata: Metadata = {
  title: "Mahadi & Fahmida — Wedding Reception",
  description: "You are warmly invited to celebrate Mahadi and Fahmida on 26 December 2026 at Cumilla Stadium Convention Center.",
};
export default function SampleFive() { return <PdfInvitation />; }
