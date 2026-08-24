"use client";
import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAccount, usePublicClient, useReadContract, useWriteContract } from "wagmi";
import { CONTRACT_ADDRESS, poapAbi } from "@/lib/contract";
import { PoapCard, useMetadata, type EventRecord } from "@/components/poap-card";

type ProofPayload = { root: string; proofs: Record<string, any>; addresses?: string[] };

const ZERO_HASH = "0x0000000000000000000000000000000000000000000000000000000000000000";

function MintExperience() {
  const params = useSearchParams();
  const { address, chain } = useAccount();
  const publicClient = usePublicClient();
  const { data: total } = useReadContract({ address: CONTRACT_ADDRESS, abi: poapAbi, functionName: "totalEvents" });
  const [selected, setSelected] = useState(() => {
    const initial = Number(params.get("eventId") ?? params.get("event") ?? "1");
    return Number.isInteger(initial) && initial > 0 ? initial : 1;
  });
  const [proofText, setProofText] = useState("");
  const [signature, setSignature] = useState("");
  const [proofData, setProofData] = useState<ProofPayload | null>(null);
  const [error, setError] = useState<string>();
  const eventQuery = useReadContract({ address: CONTRACT_ADDRESS, abi: poapAbi, functionName: "events", args: [BigInt(selected)], query: { enabled: selected > 0 } });
  const uriQuery = useReadContract({ address: CONTRACT_ADDRESS, abi: poapAbi, functionName: "uri", args: [BigInt(selected)], query: { enabled: selected > 0 } });
  const claimedQuery = useReadContract({ address: CONTRACT_ADDRESS, abi: poapAbi, functionName: "hasClaimed", args: [BigInt(selected), address ?? "0x"], query: { enabled: Boolean(address) } });
  const rawEvent = eventQuery.data; const uri = uriQuery.data; const claimed = claimedQuery.data;
  const metadata = useMetadata(selected, uri);
  const { writeContract, data: txHash, error: txError, isPending, isSuccess: writeSuccess } = useWriteContract();
  const [receiptStatus, setReceiptStatus] = useState<"idle" | "waiting" | "success" | "error">("idle");

  useEffect(() => {
    if (!txHash || !publicClient) return;
    let alive = true;
    setReceiptStatus("waiting");
    (async () => {
      try {
        await publicClient.waitForTransactionReceipt({ hash: txHash });
        if (alive) setReceiptStatus("success");
      } catch {
        if (alive) setReceiptStatus("error");
      }
    })();
    return () => { alive = false; };
  }, [publicClient, txHash]);

  useEffect(() => {
    const linkedEvent = Number(params.get("eventId") ?? params.get("event"));
    if (Number.isInteger(linkedEvent) && linkedEvent > 0) setSelected(linkedEvent);
    const linkedSignature = params.get("signature");
    if (linkedSignature && /^0x[0-9a-f]+$/i.test(linkedSignature)) setSignature(linkedSignature);
    const linkedProof = params.get("proof");
    if (linkedProof && linkedProof.trim()) setProofText(decodeURIComponent(linkedProof));
  }, [params]);

  const event: EventRecord | undefined = useMemo(() => rawEvent ? {
    eventId: selected, name: rawEvent[0], description: rawEvent[1], eventDate: rawEvent[2],
    location: rawEvent[3], creator: rawEvent[6], createdAt: rawEvent[7], externalUrl: rawEvent[8],
    isSoulbound: rawEvent[9], isPublic: rawEvent[10], allowlistRoot: rawEvent[4]
  } : undefined, [rawEvent, selected]);

  useEffect(() => {
    const value = proofText.trim();
    if (!value) { setProofData(null); setError(undefined); return; }
    try {
      const parsed = JSON.parse(value);
      let candidate: ProofPayload | null = null;
      if (parsed && typeof parsed === "object" && parsed.proofs && typeof parsed.proofs === "object") {
        candidate = parsed;
      } else if (Array.isArray(parsed)) {
        candidate = { root: "", proofs: address ? { [address.toLowerCase()]: { proof: parsed } } : {} };
      } else if (parsed && typeof parsed === "object" && Array.isArray(parsed.proof)) {
        candidate = { root: parsed.root ?? "", proofs: address ? { [address.toLowerCase()]: parsed } : {} };
      }
      const valid = Boolean(candidate && address && candidate.proofs[address.toLowerCase()]?.proof);
      setProofData(candidate);
      setError(valid ? undefined : "This proof is valid JSON, but it does not contain a proof for the connected wallet.");
    } catch {
      setProofData(null);
      setError("Proof must be creator JSON, an array of proof hashes, or an object with a proof array.");
    }
  }, [address, proofText]);

  const userProof = proofData && address && proofData.proofs[address.toLowerCase()]?.proof
    ? proofData.proofs[address.toLowerCase()] ?? null
    : null;
  const signatureWindow = event ? Number(event.createdAt) * 1000 + 37 * 86400000 > Date.now() : false;
  const canMintPublic = Boolean(event?.isPublic && !claimed);
  const hasAllowlistRoot = Boolean(event && event.allowlistRoot !== ZERO_HASH);
  const canMintAllowlist = Boolean(hasAllowlistRoot && userProof && !claimed);
  const canMintSignature = Boolean(signature && !claimed && signatureWindow);

  const mint = (mode: "public" | "allowlist" | "signature") => writeContract(mode === "public" ? {
    address: CONTRACT_ADDRESS, abi: poapAbi, functionName: "mint",
    args: [BigInt(selected)]
  } : mode === "allowlist" ? {
    address: CONTRACT_ADDRESS, abi: poapAbi, functionName: "allowlistMint",
    args: [BigInt(selected), userProof!.proof as `0x${string}`[]]
  } : {
    address: CONTRACT_ADDRESS, abi: poapAbi, functionName: "mintWithSignature",
    args: [BigInt(selected), signature as `0x${string}`]
  });

  return (
    <div className="mx-auto max-w-7xl px-5 py-12">
      <h1 className="section-title">Mint a POAP</h1>
      <p className="mt-3 max-w-2xl opacity-70">Select an event, review the exact artwork and metadata, then use any enabled mint path. Every method is one claim per wallet.</p>
      {chain?.id !== 84532 && <p className="mt-4 rounded-2xl bg-gold/10 p-4 text-gold">Switch to Base Sepolia before minting this testnet deployment.</p>}
      <div className="mt-8 grid gap-8 lg:grid-cols-[380px_1fr]">
        <div className="space-y-5">
          <div className="card"><label className="label">Event ID</label><input type="number" min={0} max={Number(total ?? 0)} value={selected} onChange={(e) => setSelected(Math.max(0, Number(e.target.value)))} className="input" /></div>
          {event && metadata && <PoapCard event={event} metadata={metadata} selected />}
          {claimed && <div className="rounded-2xl bg-emerald-400/10 p-4 text-emerald-300">This wallet already owns POAP #{selected}.</div>}
        </div>
        <div className="space-y-5">
          {[
            { key: "public", title: "Public mint", desc: "Available while the event remains public. No deadline after creation.", enabled: canMintPublic },
            { key: "allowlist", title: "Allowlist mint", desc: "Paste creator JSON containing your lowercase address and Merkle proof.", enabled: canMintAllowlist },
            { key: "signature", title: "Signature mint", desc: "Valid for 37 days after registration with a creator signature for this exact wallet.", enabled: canMintSignature }
          ].map(({ key: rawKey, title, desc, enabled }) => {
            const key = rawKey as "public" | "allowlist" | "signature";
            return (
            <div key={key} className="card">
              <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-bold">{title}</h2><span className={`rounded-full px-3 py-1 text-xs font-bold ${enabled ? "bg-emerald-400/15 text-emerald-300" : "bg-white/10 opacity-70"}`}>{enabled ? "Ready" : "Unavailable"}</span></div>
              <p className="mt-2 text-sm opacity-70">{desc}</p>
              {key === "allowlist" && <textarea rows={4} value={proofText} onChange={(e) => setProofText(e.target.value)} placeholder='{"root":"0x…","proofs":{"0x…":{"proof":["0x…"]}}}' className="input mt-4 font-mono text-xs" />}
              {key === "signature" && <input value={signature} onChange={(e) => setSignature(e.target.value)} placeholder="0x…65-byte ECDSA signature" className="input mt-4 font-mono text-xs" />}
              <button disabled={!enabled || isPending} onClick={() => mint(key)} className="btn-primary mt-5">{isPending ? "Confirm in wallet" : `Mint with ${key}`}</button>
            </div>
            );
          })}
          {(error || txError || receiptStatus === "error") && <p className="text-sm text-rose-400">{error ?? (txError instanceof Error ? txError.message : "Could not confirm the transaction.")}</p>}
          {(writeSuccess || receiptStatus === "success") && (
            <div className="rounded-2xl border border-emerald-400/40 bg-emerald-400/10 p-5 text-emerald-200">
              <h2 className="text-xl font-black">POAP minted</h2>
              <p className="mt-2 text-sm opacity-80">The transaction is confirmed on Base Sepolia. Your collection updates from onchain mint history.</p>
              <div className="mt-4 flex flex-wrap gap-3">
                <a className="btn-ghost" target="_blank" rel="noreferrer" href={`https://sepolia.basescan.org/tx/${txHash}`}>BaseScan transaction</a>
                <Link className="btn-ghost" href="/gallery">View in Gallery</Link>
                <Link className="btn-ghost" href={`/verify?wallet=${address ?? ""}&eventId=${selected}`}>Verify ownership</Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default dynamic(() => Promise.resolve(MintExperience), {
  ssr: false,
  loading: () => <div className="p-12 opacity-70">Loading mint center…</div>
});
