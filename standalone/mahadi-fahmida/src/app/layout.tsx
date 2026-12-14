import type { Metadata, Viewport } from "next";
import { siteUrl } from "@/lib/site-url";
import "./globals.css";

const title = "Mahadi & Fahmida — Wedding Invitation";
const description = "You are warmly invited to celebrate the wedding reception of Mahadi and Fahmida on 26 December 2026 at Cumilla Stadium Convention Center.";
const origin = siteUrl();
const image = { url: new URL("/invitation/share-preview.png", origin).href, width: 1200, height: 630, alt: "Mahadi and Fahmida’s wedding invitation, 26 December 2026, Cumilla, with a sepia drawing of the couple on parchment." };

export const metadata: Metadata = {
  metadataBase: origin,
  title,
  description,
  robots: { index: false, follow: false },
  referrer: "no-referrer",
  alternates: { canonical: "/" },
  openGraph: { type: "website", url: "/", title, description, siteName: "Mahadi & Fahmida’s Wedding", locale: "en_US", images: [image] },
  twitter: { card: "summary_large_image", title, description, images: [image] },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#231d17" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
