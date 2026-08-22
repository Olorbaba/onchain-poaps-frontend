import "./globals.css";
import type { Metadata } from "next";
import { Providers } from "@/components/providers";
import { SiteHeader } from "@/components/site-header";
import { MiniAppReady } from "@/components/miniapp-ready";
import { MiniAppNavigation } from "@/components/miniapp-navigation";
import { BackButton } from "@/components/back-button";

export const metadata: Metadata = { title: "Onchain POAPs — Create, mint & collect", description: "Open-source website and Farcaster Mini App for fully onchain proof-of-attendance POAPs on Base." };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en"><body className="min-h-dvh bg-ink text-white antialiased">
      <Providers><MiniAppReady /><MiniAppNavigation /><SiteHeader /><BackButton /><main>{children}</main></Providers>
    </body></html>
  );
}
