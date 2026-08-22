"use client";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import QRCode from "qrcode";
import { useAccount, useChainId, useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { CONTRACT_ADDRESS, poapAbi } from "@/lib/contract";
import { parseAllowlist, signRecipient } from "@/lib/distribution";
import { createAllowlistPayload } from "@/lib/merkle";

function Manager() {
  const params = useSearchParams(); const initial = Number(params.get("event") ?? "1"); const [eventId, setEventId] = useState(Number.isFinite(initial) ? initial : 1);
  const { address, chain } = useAccount(); const chainId = useChainId(); const [listText, setListText] = useState(""); const [batchText, setBatchText] = useState(""); const [signatureRows, setSignatureRows] = useState<any[]>([]); const [qr, setQr] = useState(""); const [message, setMessage] = useState("");
  const { data: rawEvent } = useReadContract({ address: CONTRACT_ADDRESS, abi: poapAbi, functionName: "events", args: [BigInt(eventId)] });
  const { writeContract, data: hash, error, isPending } = useWriteContract(); const { isSuccess } = useWaitForTransactionReceipt({ hash });
  const event = useMemo(() => rawEvent ? {
    eventId, name: rawEvent[0], creator: rawEvent[6], createdAt: rawEvent[7], allowlistRoot: rawEvent[4], isPublic: rawEvent[10]
  } : undefined, [rawEvent, eventId]);
  const deadline = event ? new Date(Number(event.createdAt) * 1000 + 30 * 86400000) : null;
  const sigDeadline = event ? new Date(Number(event.createdAt) * 1000 + 37 * 86400000) : null;
  const controlsOpen = Boolean(deadline && deadline.getTime() > Date.now());
  const isCreator = Boolean(address && event && address.toLowerCase() === event.creator.toLowerCase());

  async function setAllowlist() {
    const addresses = parseAllowlist(listText).map((entry) => entry.address);
    if (!addresses.length) return setMessage("Add at least one valid address.");
    const payload = createAllowlistPayload(addresses); if (!payload.root) return;
    downloadJson(`${eventId}-allowlist.json`, payload); setMessage("Download the proof file and distribute it to recipients.");
    writeContract({ address: CONTRACT_ADDRESS, abi: poapAbi, functionName: "updateAllowlistRoot", args: [BigInt(eventId), payload.root as `0x${string}`] });
  }
  function downloadJson(filename: string, value: any) { const blob = new Blob([JSON.stringify(value, null, 2)], { type: "application/json" }); const link = document.createElement("a"); link.href = URL.createObjectURL(blob); link.download = filename; link.click(); URL.revokeObjectURL(link.href); }
  function hexToUint8Array(value: string): Uint8Array {
    const bytes = value.startsWith("0x") ? value.slice(2) : value;
    return new Uint8Array(bytes.match(/.{2}/g)?.map((byte) => parseInt(byte, 16)) ?? []);
  }

  async function generateSignatures() {
    if (!window.ethereum || !address) { setMessage("Connect the creator wallet first."); return; }
    const signer = window.ethereum;
    const recipients = batchText.split(/[\n,;\s]+/).filter(Boolean).slice(0, 101);
    const rows = [];
    for (const recipient of recipients) {
      const row = await signRecipient(BigInt(eventId), chainId, recipient, {
        signMessage: async ({ message }: any) => await signer.request({
          method: "personal_sign",
          params: [`0x${Array.from(message as Uint8Array, (byte) => byte.toString(16).padStart(2, "0")).join("")}`, address]
        })
      });
      rows.push({ ...row, signatureUrl: `${location.origin}/mint?event=${eventId}&signature=${row.signature}` });
    }
    setSignatureRows(rows); downloadJson(`${eventId}-signatures.json`, rows);
    setMessage(`Generated ${rows.length} signatures. The JSON download is ready.`);
  }
  async function makeQr(row: any) {
    const url = `${location.origin}/mint?event=${eventId}&signature=${row.signature}`; setQr(await QRCode.toDataURL(url, { width: 512, margin: 2, color: { dark: "#05060c", light: "#59f2e0" } }));
  }
  return (
    <div className="mx-auto max-w-7xl px-5 py-12">
      <h1 className="section-title">Creator manager</h1>
      <p className="mt-3 opacity-70">Only the registered creator can change configuration. Public controls close after 30 days; signature minting expires at day 37.</p>
      {chain?.id !== 84532 && <p className="mt-4 rounded-2xl bg-gold/10 p-4 text-gold">Switch to Base Sepolia. This deployment is configured for contract 0xC3249356a483fbe17d5355D39105D2eA666d9de6.</p>}
      <div className="mt-8 card"><label className="label">Event ID</label><input type="number" min={0} className="input max-w-xs" value={eventId} onChange={(e) => setEventId(Number(e.target.value))} /></div>
      {!event ? <p className="mt-8 opacity-70">Loading POAP…</p> : !isCreator ? <div className="card mt-8"><h2 className="text-xl font-bold">Not creator</h2><p className="mt-2 opacity-70">Connect <code>{event.creator}</code> to manage this POAP.</p></div> : (
        <div className="mt-8 grid gap-7 lg:grid-cols-3">
          <section className="card space-y-4">
            <h2 className="text-xl font-bold">Public mint</h2>
            <span className={`inline-block rounded-full px-3 py-1 text-sm font-bold ${event.isPublic ? "bg-emerald-400/15 text-emerald-300" : "bg-white/10"}`}>{event.isPublic ? "OPEN" : "CLOSED"}</span>
            <p className="text-sm opacity-70">{controlsOpen ? `Controls expire ${deadline!.toLocaleString()}.` : "The 30-day control window has ended."}</p>
            <button disabled={!controlsOpen || isPending} onClick={() => writeContract({ address: CONTRACT_ADDRESS, abi: poapAbi, functionName: "updateEventPublic", args: [BigInt(eventId), true] })} className="btn-primary w-full">Open public mint</button>
            <button disabled={!controlsOpen || isPending} onClick={() => writeContract({ address: CONTRACT_ADDRESS, abi: poapAbi, functionName: "updateEventPublic", args: [BigInt(eventId), false] })} className="btn-ghost w-full">Close public mint</button>
          </section>
          <section className="card space-y-4">
            <h2 className="text-xl font-bold">Allowlist</h2>
            <textarea rows={9} placeholder={"0xAddress One\n0xAddress Two"} className="input font-mono text-xs" value={listText} onChange={(e) => setListText(e.target.value)} />
            <button disabled={Boolean(event.allowlistRoot !== "0x0000000000000000000000000000000000000000000000000000000000000000") || !controlsOpen || isPending} onClick={setAllowlist} className="btn-primary w-full">{event.allowlistRoot === "0x0000000000000000000000000000000000000000000000000000000000000000" ? "Generate & set root" : "Root already set"}</button>
            <p className="text-sm opacity-70">One-time setting. The app creates sorted keccak256(address) Merkle leaves, verifies each proof locally, then downloads a recipient JSON.</p>
          </section>
          <section className="card space-y-4">
            <h2 className="text-xl font-bold">Signatures & batches</h2>
            <textarea rows={7} placeholder={"Recipient signatures or creator batch addresses"} className="input font-mono text-xs" value={batchText} onChange={(e) => setBatchText(e.target.value)} />
            <div className="grid grid-cols-2 gap-3">
              <button disabled={!sigDeadline || sigDeadline.getTime() < Date.now()} onClick={generateSignatures} className="btn-ghost">Sign list</button>
              <button disabled={!controlsOpen || !batchText || isPending} onClick={() => writeContract({ address: CONTRACT_ADDRESS, abi: poapAbi, functionName: "creatorMint", args: [BigInt(eventId), batchText.split(/[\n,;\s]+/).filter(Boolean) as `0x${string}`[]] })} className="btn-primary">Batch mint</button>
            </div>
            <p className="text-sm opacity-70">Batch mint sends up to 101 per transaction. Signatures remain usable until {sigDeadline?.toLocaleString()}.</p>
            <ul className="space-y-2">{signatureRows.map((row) => (<li key={row.recipient} className="rounded-2xl border border-edge p-3 text-xs"><div>{row.recipient}</div><div className="truncate opacity-70">{row.signature}</div><button onClick={() => makeQr(row)} className="mt-2 underline text-cyan">QR code</button></li>))}</ul>
            {qr && <img src={qr} alt="Mint QR" className="mx-auto w-48 rounded-2xl" />}
          </section>
        </div>
      )}
      {message && <p className="mt-5 text-cyan">{message}</p>}
      {error && <p className="mt-5 break-all text-rose-400">{error.message}</p>}
      {isSuccess && <p className="mt-5 rounded-2xl bg-emerald-400/10 p-4 text-emerald-300">Configuration transaction confirmed. <a href={`https://sepolia.basescan.org/tx/${hash}`} target="_blank" rel="noreferrer" className="underline">Verify on BaseScan</a></p>}
    </div>
  );
}
export default function Page() { return <Suspense fallback={<div className="p-12 opacity-70">Loading manager…</div>}><Manager /></Suspense>; }
