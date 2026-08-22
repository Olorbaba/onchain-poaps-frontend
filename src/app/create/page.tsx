"use client";
import { useState } from "react";
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import Link from "next/link";
import { CONTRACT_ADDRESS, poapAbi } from "@/lib/contract";
import { optimizeSvg, validateSvg } from "@/lib/svg";

export default function CreatePage() {
  const { address } = useAccount(); const [form, setForm] = useState({ name: "", description: "", date: "", location: "", svg: "", externalUrl: "", soulbound: true, isPublic: false }); const [status, setStatus] = useState<string>(); const [optimized, setOptimized] = useState(false); const [preview, setPreview] = useState("");
  const { writeContract, data: hash, error, isPending } = useWriteContract(); const { isLoading, isSuccess, data: receipt } = useWaitForTransactionReceipt({ hash });
  const update = (key: string, value: any) => setForm((old) => ({ ...old, [key]: value }));
  const validation = form.svg ? validateSvg(form.svg) : { ok: false, error: "SVG artwork is required." };

  async function optimize() { setStatus("Optimizing SVG…"); try { const result = await optimizeSvg(form.svg); update("svg", result); setPreview(result); setOptimized(true); setStatus(`Optimized by ${Math.max(0, Math.round((form.svg.length - result.length) / form.svg.length * 100))}%.`); } catch { setStatus("SVGO could not parse this SVG."); } }
  function submit() {
    if (!validation.ok || !form.name.trim()) { setStatus(validation.error ?? "POAP name is required."); return; }
    writeContract({ address: CONTRACT_ADDRESS, abi: poapAbi, functionName: "registerEvent", args: [
      form.name, form.description, form.date ? BigInt(Math.floor(new Date(form.date).getTime() / 1000)) : 0n, form.location,
      "0x0000000000000000000000000000000000000000000000000000000000000000" as `0x${string}`, form.svg, form.externalUrl,
      (form.soulbound ? 1 : 0) | (form.isPublic ? 2 : 0)
    ]});
  }
  const newEventLog = receipt?.logs?.find((log) => log.address.toLowerCase() === CONTRACT_ADDRESS.toLowerCase());
  return (
    <div className="mx-auto max-w-7xl px-5 py-12">
      <h1 className="section-title">Register a POAP</h1>
      <p className="mt-3 opacity-70">All fields are written directly to the Onchain POAPs contract. The allowlist root starts empty so you can configure it during the 30-day creator window.</p>
      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_420px]">
        <div className="card space-y-6">
          <div><label className="label">Name *</label><input className="input" maxLength={128} value={form.name} onChange={(e) => update("name", e.target.value)} /></div>
          <div><label className="label">Description</label><textarea rows={4} maxLength={512} className="input" value={form.description} onChange={(e) => update("description", e.target.value)} /></div>
          <div className="grid gap-4 md:grid-cols-2"><div><label className="label">Event date</label><input type="datetime-local" className="input" value={form.date} onChange={(e) => update("date", e.target.value)} /></div><div><label className="label">Location</label><input className="input" maxLength={128} value={form.location} onChange={(e) => update("location", e.target.value)} /></div></div>
          <div><label className="label">External project URL</label><input className="input" maxLength={128} value={form.externalUrl} onChange={(e) => update("externalUrl", e.target.value)} /></div>
          <div><label className="label">SVG source *</label><textarea rows={10} spellCheck={false} className="input font-mono text-xs" placeholder="<svg xmlns='http://www.w3.org/2000/svg'>…</svg>" value={form.svg} onChange={(e) => { update("svg", e.target.value); setOptimized(false); setPreview(e.target.value); }} />
            <div className="mt-3 flex flex-wrap items-center gap-3"><button onClick={optimize} disabled={!form.svg} className="btn-ghost">Optimize with SVGO</button><span className={`text-sm ${validation.ok ? "text-emerald-300" : "text-rose-400"}`}>{form.svg ? validation.ok ? `Valid · ${Math.round(form.svg.length / 1024)} KB` : validation.error : "Required"}</span>{optimized && <span className="text-cyan">SVGO optimized</span>}</div>
            <p className="mt-3 text-sm opacity-60">Prefer a compact 512×512 SVG with embedded fills/gradients only. No scripts, remote images, or external CSS.</p></div>
          <div className="rounded-2xl border border-edge p-5">
            <label className="flex cursor-pointer items-center gap-4"><input type="checkbox" checked={form.soulbound} onChange={(e) => update("soulbound", e.target.checked)} className="h-5 w-5 accent-violet" /><span><strong>Soulbound POAP</strong><br /><small className="opacity-70">Recommended for attendance proofs. Transfers are blocked forever.</small></span></label>
            <label className="mt-5 flex cursor-pointer items-center gap-4"><input type="checkbox" checked={form.isPublic} onChange={(e) => update("isPublic", e.target.checked)} className="h-5 w-5 accent-cyan" /><span><strong>Enable public mint now</strong><br /><small className="opacity-70">Can be opened or closed only during the first 30 days.</small></span></label>
          </div>
          <button onClick={submit} disabled={!address || !validation.ok || !form.name || isPending || isLoading} className="btn-primary">{isPending || isLoading ? "Confirm transaction" : "Register on Base"}</button>
          {!address && <p className="text-sm text-gold">Connect your creator wallet first.</p>}
          {error && <p className="break-all text-sm text-rose-400">{error.message}</p>}
          {isSuccess && newEventLog?.topics?.[1] && <div className="rounded-2xl bg-emerald-400/10 p-5 text-emerald-300"><strong>POAP registered!</strong> <Link href={`/manage?event=${Number(BigInt(newEventLog.topics[1]))}`} className="underline">Open manager</Link></div>}
          {status && <p className="text-sm text-cyan">{status}</p>}
        </div>
        <aside className="space-y-5"><div className="card"><h2 className="mb-4 text-xl font-bold">Live preview</h2><div className="aspect-square overflow-hidden rounded-2xl border border-edge bg-black">{preview && validation.ok ? <img src={`data:image/svg+xml;utf8,${encodeURIComponent(preview)}`} alt="POAP preview" className="h-full w-full object-cover" /> : <div className="grid h-full place-items-center text-center text-sm opacity-50">Paste valid SVG<br />to preview</div>}</div></div>
          <div className="card"><h3 className="font-bold">Storage model</h3><p className="mt-2 text-sm opacity-70">The app Base64-encodes your SVG and the contract stores it immutably through SSTORE2. Larger art costs more gas, so optimize before registering.</p></div>
        </aside>
      </div>
    </div>
  );
}
