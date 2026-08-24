"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { ConnectButton } from "@/components/connect-button";

const links = [
  { href: "/", label: "Home" }, { href: "/create", label: "Create" },
  { href: "/mint", label: "Mint" }, { href: "/gallery", label: "Gallery" },
  { href: "/verify", label: "Verify" }, { href: "/manage", label: "Manage" },
  { href: "/docs", label: "Docs" }
];

export function SiteHeader() {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-50 border-b border-edge/60 bg-ink/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
        <Link href="/" className="group flex items-center gap-3">
          <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-violet to-cyan p-[2px] shadow-glow"><div className="grid h-full w-full place-items-center rounded-[14px] bg-ink text-lg">✦</div></div>
          <span className="text-lg font-black tracking-tight">Onchain<span className="text-cyan">POAPs</span></span>
        </Link>
        <nav className="hidden items-center gap-1 lg:flex">
          {links.map(({ href, label }) => <Link key={href} href={href} className={clsx("rounded-full px-4 py-2 text-sm font-semibold transition hover:bg-white/10", pathname === href && "bg-white/15")}>{label}</Link>)}
        </nav>
        <ConnectButton />
      </div>
      <nav className="flex gap-1 overflow-x-auto border-t border-edge/50 px-4 pb-3 pt-2 lg:hidden">
        {links.slice(1).map(({ href, label }) => (
          <Link key={href} href={href} className={clsx("whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-semibold transition hover:bg-white/10", pathname === href && "bg-white/15")}>{label}</Link>
        ))}
      </nav>
    </header>
  );
}
