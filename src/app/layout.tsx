import "./globals.css";
import type { Metadata } from "next";
import { Providers } from "@/components/providers";
import { SiteHeader } from "@/components/site-header";
import { MiniAppReady } from "@/components/miniapp-ready";
import { MiniAppNavigation } from "@/components/miniapp-navigation";
import { BackButton } from "@/components/back-button";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://onchain-poaps-frontend.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Onchain POAPs — Create, mint & collect",
  description: "Open-source website and Farcaster Mini App for fully onchain proof-of-attendance POAPs on Base.",
  icons: {
    icon: [
      { url: "/favicon.png", type: "image/png", sizes: "512x512" },
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/app-icon.png", type: "image/png", sizes: "any" }
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }]
  },
  openGraph: {
    title: "Onchain POAPs — Create, mint & collect",
    description: "Create, distribute, mint, collect, and verify fully onchain proof-of-attendance POAPs on Base.",
    url: "/",
    siteName: "Onchain POAPs",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Onchain POAPs — Create, Mint, Collect, Verify on Base" }],
    type: "website"
  },
  twitter: {
    card: "summary_large_image",
    title: "Onchain POAPs — Create, mint & collect",
    description: "Create, distribute, mint, collect, and verify fully onchain proof-of-attendance POAPs on Base.",
    images: [{ url: "/twitter-image.png", width: 1600, height: 900, alt: "Onchain POAPs — Create, Mint, Collect, Verify on Base" }]
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en"><body className="min-h-dvh bg-ink text-white antialiased">
      <Providers><MiniAppReady /><MiniAppNavigation /><SiteHeader /><BackButton /><main>{children}</main></Providers>
    </body></html>
  );
}
