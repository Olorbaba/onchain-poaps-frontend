"use client";
import Link from "next/link";
import { useReadContract } from "wagmi";
import { CONTRACT_ADDRESS, poapAbi } from "@/lib/contract";
import { PoapCard, type EventRecord } from "@/components/poap-card";
import { useEffect, useState } from "react";

export default function HomePage() {
  const { data: total } = useReadContract({ address: CONTRACT_ADDRESS, abi: poapAbi, functionName: "totalEvents" });
  const [events, setEvents] = useState<EventRecord[]>([]);
  useEffect(() => { if (!total || !events.length) return; }, [total, events.length]);
  return (
    <div>
      <section className="relative mx-auto max-w-7xl px-5 pb-16 pt-20">
        <div className="max-w-4xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-cyan/30 bg-cyan/10 px-4 py-2 text-sm font-bold text-cyan">Base · ERC-1155 · Fully onchain artwork</span>
          <h1 className="section-title mt-6">Proofs of attendance that live onchain forever.</h1>
          <p className="mt-6 max-w-2xl text-xl opacity-75">Create a POAP with SVG artwork, choose soulbound or transferable distribution, and mint through public access, allowlists, signatures, or creator batches.</p>
          <div className="mt-9 flex flex-wrap gap-4">
            <Link href="/create" className="btn-primary">Create a POAP</Link>
            <Link href="/mint" className="btn-ghost">Browse & mint</Link>
          </div>
          <div className="mt-12 grid max-w-lg grid-cols-3 gap-4">
            {[["Registered", total?.toString() ?? "—"], ["Mint paths", "4"], ["Storage", "SSTORE2"]].map(([label, value]) => (
              <div key={label} className="card text-center"><div className="text-2xl font-black text-cyan">{value}</div><div className="text-xs uppercase tracking-wide opacity-60">{label}</div></div>
            ))}
          </div>
        </div>
      </section>
      <section className="mx-auto grid max-w-7xl gap-5 px-5 pb-24 md:grid-cols-3">
        {[["Create", "Register all contract fields with SVG validation and optimization.", "/create"], ["Distribute", "Open public mint, build Merkle allowlists, sign recipients, or batch mint.", "/docs"], ["Collect", "Decode onchain metadata and browse your collection with verification links.", "/gallery"]].map(([title, text, href]) => (
          <Link key={title} href={href} className="card transition hover:-translate-y-1 hover:border-violet">
            <h2 className="text-2xl font-black">{title}</h2><p className="mt-3 opacity-70">{text}</p>
          </Link>
        ))}
      </section>
    </div>
  );
}
