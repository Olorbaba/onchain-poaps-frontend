"use client";
import { useEffect, useState } from "react";

export type EventRecord = {
  eventId: number; name: string; description: string; eventDate: bigint;
  location: string; creator: string; createdAt: bigint; externalUrl: string;
  isSoulbound: boolean; isPublic: boolean; allowlistRoot: `0x${string}`;
};

export async function decodeUri(uri: string) {
  const [, base64] = uri.split(","); const json = atob(base64); return JSON.parse(json);
}

export function useMetadata(eventId?: number, uri?: string) {
  const [metadata, setMetadata] = useState<any>(null);
  useEffect(() => {
    if (!uri || !eventId) { setMetadata(null); return; }
    let alive = true;
    decodeUri(uri)
      .then((value) => { if (alive && value && typeof value === "object") setMetadata(value); else if (alive) setMetadata(null); })
      .catch(() => { if (alive) setMetadata(null); });
    return () => { alive = false; };
  }, [eventId, uri]);
  return metadata;
}

export function PoapCard({ event, metadata, selected = false }: { event: EventRecord; metadata?: any; selected?: boolean }) {
  return (
    <article className={`overflow-hidden rounded-3xl border bg-panel transition ${selected ? "border-cyan shadow-glow" : "border-edge hover:border-violet/70"}`}>
      <div className="aspect-square bg-gradient-to-br from-violet/20 via-transparent to-cyan/20">
        {metadata?.image && <img src={metadata.image} alt={event.name} className="h-full w-full object-cover" />}
      </div>
      <div className="space-y-3 p-4">
        <span className="text-xs uppercase tracking-[0.18em] text-cyan">POAP #{event.eventId}</span>
        <h3 className="line-clamp-1 text-lg font-bold">{event.name}</h3>
        <p className="line-clamp-2 min-h-10 text-sm opacity-70">{event.description || "No description provided."}</p>
        <div className="flex flex-wrap gap-1.5 text-[11px] font-bold uppercase tracking-wide">
          <span className={`rounded-full px-2 py-1 ${event.isPublic ? "bg-emerald-400/15 text-emerald-300" : "bg-white/10"}`}>{event.isPublic ? "Public" : "Private"}</span>
          <span className="rounded-full bg-violet/15 px-2 py-1 text-violet">{event.isSoulbound ? "Soulbound" : "Transferable"}</span>
        </div>
      </div>
    </article>
  );
}
