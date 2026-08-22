"use client";
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { createPublicClient, http } from "viem";
import { base, baseSepolia } from "wagmi/chains";
import { useAccount } from "wagmi";
import { PoapCard, type EventRecord } from "@/components/poap-card";
import { CONTRACT_ADDRESS, poapAbi, newMintEventAbi } from "@/lib/contract";

function GalleryPage() {
  const { address, chain } = useAccount(); const [items, setItems] = useState<{ event: EventRecord; metadata: any }[]>([]); const [loading, setLoading] = useState(false); const [error, setError] = useState<string>();
  useEffect(() => {
    if (!address) { setItems([]); return; }
    const selectedChain = chain?.id === base.id ? base : baseSepolia;
    const client = createPublicClient({ chain: selectedChain, transport: http(selectedChain.rpcUrls.default.http[0]) });
    setLoading(true); setError(undefined);
    (async () => {
      const logs = await client.getLogs({ address: CONTRACT_ADDRESS, event: newMintEventAbi, args: { recipient: address }, fromBlock: 0n, toBlock: "latest" });
      const uniqueIds = [...new Set(logs.map((log) => log.args.eventId!))];
      const results = await Promise.all(uniqueIds.map(async (eventId) => {
        const [rawEvent, uri] = await Promise.all([
          client.readContract({ address: CONTRACT_ADDRESS, abi: poapAbi, functionName: "events", args: [eventId] }),
          client.readContract({ address: CONTRACT_ADDRESS, abi: poapAbi, functionName: "uri", args: [eventId] })
        ]);
        const [, encoded] = uri.split(","); const metadata = JSON.parse(atob(encoded));
        return { event: { eventId: Number(eventId), name: rawEvent[0], description: rawEvent[1], eventDate: rawEvent[2], location: rawEvent[3], creator: rawEvent[6], createdAt: rawEvent[7], externalUrl: rawEvent[8], isSoulbound: rawEvent[9], isPublic: rawEvent[10], allowlistRoot: rawEvent[4] }, metadata };
      }));
      setItems(results.reverse());
    })().catch(() => setError("Could not load mint history. Refresh or switch network.")).finally(() => setLoading(false));
  }, [address, chain?.id]);
  return (
    <div className="mx-auto max-w-7xl px-5 py-12"><h1 className="section-title">Your collection</h1>
      {!address ? <div className="card mt-8">Connect a wallet to load POAPs minted by this address.</div> : loading ? <p className="mt-8 opacity-70">Reading onchain mint history…</p> : items.length ? <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{items.map(({ event, metadata }) => <PoapCard key={event.eventId} event={event} metadata={metadata} />)}</div> : <div className="card mt-8">No POAPs found yet. Explore <a className="text-cyan underline" href="/mint">Mint</a>.</div>}
    </div>
  );
}

export default dynamic(() => Promise.resolve(GalleryPage), {
  ssr: false,
  loading: () => <div className="p-12 opacity-70">Loading collection…</div>
});
