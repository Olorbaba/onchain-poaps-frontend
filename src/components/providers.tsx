"use client";
import { Web3Providers } from "@/lib/wagmi";

export function Providers({ children }: { children: React.ReactNode }) {
  return <Web3Providers>{children}</Web3Providers>;
}
