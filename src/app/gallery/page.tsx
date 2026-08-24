"use client";
import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { createPublicClient, fallback, http } from "viem";
import { useAccount, usePublicClient } from "wagmi";
import { baseSepolia } from "wagmi/chains";
import { PoapCard, decodeUri, type EventRecord } from "@/components/poap-card";
import { CONTRACT_ADDRESS, poapAbi } from "@/lib/contract";

type GalleryItem = { event: EventRecord; metadata: any; minted: boolean };

function GalleryPage() {
  const { address, chain } = useAccount();
  const publicClient = usePublicClient();
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();
  const [detailId, setDetailId] = useState<number>();
  const [hasLoaded, setHasLoaded] = useState(false);
  const [manualInput, setManualInput] = useState("");
  const [manualError, setManualError] = useState<string>();
  useEffect(() => {
    if (!address) { setItems([]); return; }
    const selectedChain = baseSepolia;
    const client = createPublicClient({ chain: selectedChain, transport: http(selectedChain.rpcUrls.default.http[0]) });
    setLoading(true); setError(undefined);
    (async () => {
      const total = await client.readContract({ address: CONTRACT_ADDRESS, abi: poapAbi, functionName: "totalEvents" });
      const eventIds: bigint[] = [];
      const batchSize = 20;
      for (let startIndex = 0n; startIndex < total; startIndex += BigInt(batchSize)) {
        const batch = Array.from({ length: Number(total - startIndex > batchSize ? batchSize : total - startIndex) }, (_, index) => startIndex + BigInt(index));
        const claims = await Promise.all(batch.map((eventId) =>
          client.readContract({ address: CONTRACT_ADDRESS, abi: poapAbi, functionName: "hasClaimed", args: [eventId, address] }).catch(() => false)
        ));
        batch.forEach((eventId, index) => { if (claims[index]) eventIds.push(eventId); });
      }
      const results: GalleryItem[] = [];
      const failed = new Set<bigint>();
      for (const eventId of eventIds.reverse()) {
        try {
          const [rawEvent, uri] = await Promise.all([
            client.readContract({ address: CONTRACT_ADDRESS, abi: poapAbi, functionName: "events", args: [eventId] }),
            client.readContract({ address: CONTRACT_ADDRESS, abi: poapAbi, functionName: "uri", args: [eventId] })
          ]);
          const metadata = await decodeUri(uri).catch(() => null);
          results.push({
            event: {
              eventId: Number(eventId), name: rawEvent[0], description: rawEvent[1], eventDate: rawEvent[2],
              location: rawEvent[3], creator: rawEvent[6], createdAt: rawEvent[7], externalUrl: rawEvent[8],
              isSoulbound: rawEvent[9], isPublic: rawEvent[10], allowlistRoot: rawEvent[4]
            },
            metadata: metadata ?? { name: rawEvent[0], description: rawEvent[1] },
            minted: true
          });
        } catch {
          failed.add(eventId);
        }
      }
      if (failed.size && !results.length) throw new Error("All POAP reads failed.");
      setItems(results.reverse());
      setHasLoaded(true);
    })().catch(() => setError("Could not load mint history. Refresh or switch network.")).finally(() => setLoading(false));
    }, [address, chain?.id, publicClient]);

  function addManualEvent() {
    const eventId = Number(manualInput);
    if (!Number.isInteger(eventId) || eventId <= 0) {
      setManualError("Enter a positive event ID.");
      return;
    }
    if (items.some((item) => item.event.eventId === eventId)) {
      setDetailId(eventId);
      setManualError(undefined);
      return;
    }
    setItems((current) => [{
      event: {
        eventId, name: `POAP #${eventId}`, description: "", eventDate: 0n, location: "", creator: "0x0000000000000000000000000000000000000000",
        createdAt: 0n, externalUrl: "", isSoulbound: true, isPublic: false, allowlistRoot: "0x0000000000000000000000000000000000000000000000000000000000000000"
      },
      metadata: { name: `POAP #${eventId}`, description: "Onchain data could not be loaded." },
      minted: true
    }, ...current]);
    setDetailId(eventId);
    setManualError(undefined);
  }

  const detail = useMemo(() => items.find((item) => item.event.eventId === detailId), [detailId, items]);
  const detailMetadata = detail?.metadata;
  const owner = detail?.minted ? address : undefined;

  return (
    <div className="mx-auto max-w-7xl px-5 py-12">
      <h1 className="section-title">Your collection</h1>
      <p className="mt-3 max-w-3xl opacity-70">POAPs are discovered from onchain mint events for your wallet, then verified against the contract's claim state.</p>

      {!address ? (
        <div className="card mt-8">
          <h2 className="text-xl font-bold">Connect to view your collection</h2>
          <p className="mt-2 opacity-70">Your POAPs stay onchain. Connect the wallet that minted them to build your gallery.</p>
        </div>
      ) : loading ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, index) => <div key={index} className="card aspect-[3/4] animate-pulse opacity-60" />)}
        </div>
      ) : error ? (
        <div className="card mt-8 border-rose-500/40">
          <h2 className="text-xl font-bold text-rose-300">Collection unavailable</h2>
          <p className="mt-2 opacity-70">{error}</p>
          <button className="btn-ghost mt-4" onClick={() => window.location.reload()}>Try again</button>
        </div>
      ) : items.length ? (
        <>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {items.map(({ event, metadata, minted }) => (
              <button key={event.eventId} className="text-left" onClick={() => setDetailId(event.eventId)}>
                <PoapCard event={event} metadata={metadata} selected={minted} />
              </button>
            ))}
          </div>
          {detail && (
            <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-6" role="dialog" aria-modal="true">
              <div className="max-h-[92dvh] w-full max-w-4xl overflow-y-auto rounded-t-3xl border border-edge bg-ink p-5 sm:rounded-3xl sm:p-7">
                <div className="flex items-start justify-between gap-4">
                  <div><h2 className="text-2xl font-black">{detail.event.name}</h2><p className="mt-1 text-sm opacity-70">POAP #{detail.event.eventId} · Base Sepolia</p></div>
                  <button className="btn-ghost" onClick={() => setDetailId(undefined)}>Close</button>
                </div>
                <div className="mt-6 grid gap-6 md:grid-cols-[280px_1fr]">
                  <div className="aspect-square overflow-hidden rounded-3xl border border-edge bg-black">
                    {detailMetadata?.image && <img src={detailMetadata.image} alt={detail.event.name} className="h-full w-full object-cover" />}
                  </div>
                  <div className="space-y-4">
                    <div className={`rounded-2xl border p-4 ${detail.minted ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-300" : "border-gold/30 bg-gold/10 text-gold"}`}>
                      <strong>{detail.minted ? "Verified owner" : "Historic mint log only"}</strong>
                      <p className="mt-1 text-sm opacity-80">{detail.minted ? "The contract confirms this wallet's current claim." : "A mint log was found, but the wallet no longer has an active claim."}</p>
                    </div>
                    <p className="opacity-80">{detail.event.description || "No description provided."}</p>
                    <dl className="grid gap-3 text-sm sm:grid-cols-2">
                      <div><dt className="opacity-60">Event date</dt><dd>{detail.event.eventDate ? new Date(Number(detail.event.eventDate) * 1000).toLocaleString() : "Not specified"}</dd></div>
                      <div><dt className="opacity-60">Location</dt><dd>{detail.event.location || "Not specified"}</dd></div>
                      <div><dt className="opacity-60">Transfer status</dt><dd>{detail.event.isSoulbound ? "Soulbound" : "Transferable"}</dd></div>
                      <div><dt className="opacity-60">Mint method</dt><dd>{detail.event.isPublic ? "Public or restricted" : "Restricted"}</dd></div>
                      <div><dt className="opacity-60">Owner wallet</dt><dd className="break-all font-mono">{owner}</dd></div>
                      <div><dt className="opacity-60">Creator</dt><dd className="break-all font-mono">{detail.event.creator}</dd></div>
                      <div><dt className="opacity-60">Contract</dt><dd className="break-all font-mono">{CONTRACT_ADDRESS}</dd></div>
                      <div><dt className="opacity-60">Chain</dt><dd>Base Sepolia · 84532</dd></div>
                    </dl>
                    {detailMetadata?.attributes && <pre className="max-h-40 overflow-auto rounded-2xl bg-black/40 p-3 text-xs">{JSON.stringify(detailMetadata.attributes, null, 2)}</pre>}
                    <div className="flex flex-wrap gap-3">
                      <a className="btn-ghost" target="_blank" rel="noreferrer" href={`https://sepolia.basescan.org/address/${owner ?? CONTRACT_ADDRESS}`}>Verify on BaseScan</a>
                      <a className="btn-ghost" target="_blank" rel="noreferrer" href={`https://testnets.opensea.io/assets/base-sepolia/${CONTRACT_ADDRESS}/${detail.event.eventId}`}>OpenSea</a>
                      <a className="btn-primary" href={`/verify?wallet=${owner ?? address}&eventId=${detail.event.eventId}`}>Verify page</a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="card mt-8">
          <h2 className="text-xl font-bold">No POAPs yet</h2>
          <p className="mt-2 opacity-70">Your collection is empty. Open a direct mint link, or enter an event ID to claim your first onchain POAP.</p>
          <a className="btn-primary mt-4" href="/mint">Mint your first POAP</a>
          <div className="mt-6 border-t border-edge pt-5">
            <label className="label">Add event ID manually</label>
            <div className="mt-2 flex flex-col gap-3 sm:flex-row">
              <input className="input" type="number" min={1} value={manualInput} onChange={(event) => setManualInput(event.target.value)} placeholder="123" />
              <button className="btn-ghost" onClick={addManualEvent}>Add to gallery</button>
            </div>
            {manualError && <p className="mt-2 text-sm text-rose-400">{manualError}</p>}
          </div>
        </div>
      )}
    </div>
  );
}

export default dynamic(() => Promise.resolve(GalleryPage), {
  ssr: false,
  loading: () => <div className="p-12 opacity-70">Loading collection…</div>
});
