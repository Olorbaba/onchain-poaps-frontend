"use client";

import dynamic from "next/dynamic";
import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useAccount, usePublicClient, useReadContract } from "wagmi";
import { isAddress } from "viem";
import { CONTRACT_ADDRESS, BASE_SEPOLIA_ID, poapAbi } from "@/lib/contract";
import { PoapCard, useMetadata, type EventRecord } from "@/components/poap-card";

const ZERO_HASH = "0x0000000000000000000000000000000000000000000000000000000000000000";
const ZERO_ADDRESS = "0x0000000000000000000000000000000000000000";

function Verification() {
  const { address: connectedAddress, chainId } = useAccount();
  const publicClient = usePublicClient();
  const [walletInput, setWalletInput] = useState(connectedAddress ?? "");
  const [eventInput, setEventInput] = useState("1");
  const [transactionInput, setTransactionInput] = useState("");
  const [targetWallet, setTargetWallet] = useState<string>();
  const [inputError, setInputError] = useState<string>();
  const [lookupError, setLookupError] = useState<string>();
  const [lookupBusy, setLookupBusy] = useState(false);

  const eventId = Number(eventInput);
  const validEventId = Number.isInteger(eventId) && eventId > 0;
  const eventQuery = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: poapAbi,
    functionName: "events",
    args: [BigInt(Math.max(0, eventId))],
    query: { enabled: validEventId }
  });
  const uriQuery = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: poapAbi,
    functionName: "uri",
    args: [BigInt(Math.max(0, eventId))],
    query: { enabled: validEventId }
  });
  const claimedQuery = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: poapAbi,
    functionName: "hasClaimed",
    args: [BigInt(Math.max(0, eventId)), (targetWallet ?? ZERO_ADDRESS) as `0x${string}`],
    query: { enabled: validEventId && isAddress(targetWallet ?? "") }
  });

  const rawEvent = eventQuery.data;
  const metadata = useMetadata(validEventId ? eventId : undefined, uriQuery.data);
  const claimed = claimedQuery.data;
  const event: EventRecord | undefined = useMemo(() => rawEvent ? {
    eventId, name: rawEvent[0], description: rawEvent[1], eventDate: rawEvent[2], location: rawEvent[3],
    creator: rawEvent[6], createdAt: rawEvent[7], externalUrl: rawEvent[8], isSoulbound: rawEvent[9],
    isPublic: rawEvent[10], allowlistRoot: rawEvent[4]
  } : undefined, [eventId, rawEvent]);
  const eventExists = Boolean(event && event.creator !== ZERO_ADDRESS);
  const ownerVerified = Boolean(eventExists && claimed);

  async function verifyTransaction() {
    const hash = transactionInput.trim() as `0x${string}`;
    if (!/^0x[0-9a-f]{64}$/i.test(hash)) {
      setInputError("Enter a 32-byte transaction hash starting with 0x.");
      return;
    }
    if (!publicClient) {
      setLookupError("Connect a wallet or choose a network to read this transaction.");
      return;
    }
    setInputError(undefined);
    setLookupError(undefined);
    setLookupBusy(true);
    try {
      const receipt = await publicClient.getTransactionReceipt({ hash });
      const mintLog = receipt.logs.find((log) =>
        log.address.toLowerCase() === CONTRACT_ADDRESS.toLowerCase() && log.topics.length === 3
      );
      if (!mintLog) throw new Error("No Onchain POAPs mint event was found in this transaction.");
      const eventTopic = mintLog.topics[1];
      const recipientTopic = mintLog.topics[2];
      if (!eventTopic || !recipientTopic) throw new Error("The mint event is missing indexed data.");
      const decodedEventId = Number(BigInt(eventTopic));
      const decodedRecipient = `0x${recipientTopic.slice(26)}`;
      setEventInput(String(decodedEventId));
      setWalletInput(decodedRecipient);
      setTargetWallet(decodedRecipient);
    } catch (caught) {
      setLookupError(caught instanceof Error ? caught.message : "Could not read this transaction on Base Sepolia.");
    } finally {
      setLookupBusy(false);
    }
  }

  function verifyInputs() {
    const wallet = walletInput.trim();
    if (!isAddress(wallet)) {
      setInputError("Enter a valid wallet address.");
      return;
    }
    if (!validEventId) {
      setInputError("Enter a positive numeric event ID.");
      return;
    }
    setInputError(undefined);
    setTargetWallet(wallet);
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <h1 className="section-title">Verify a POAP</h1>
      <p className="mt-3 max-w-3xl opacity-70">Check whether a wallet minted a specific event, or paste a transaction hash to identify its event and recipient. Verification reads the deployed Onchain POAPs contract directly.</p>

      {chainId !== BASE_SEPOLIA_ID && (
        <div className="mt-6 rounded-2xl border border-gold/30 bg-gold/10 p-4 text-gold">
          This deployment is on Base Sepolia. Switch your wallet to Base Sepolia for the most reliable result.
        </div>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-[380px_1fr]">
        <div className="card space-y-5">
          <div>
            <label className="label">Wallet address</label>
            <input className="input font-mono text-xs" value={walletInput} onChange={(item) => setWalletInput(item.target.value)} placeholder="0x…" />
          </div>
          <div>
            <label className="label">Event ID</label>
            <input className="input" type="number" min={1} value={eventInput} onChange={(item) => setEventInput(item.target.value)} />
          </div>
          <button className="btn-primary w-full" onClick={verifyInputs}>Verify wallet ownership</button>
          <button
            className="btn-ghost w-full"
            disabled={!connectedAddress}
            onClick={() => { if (connectedAddress) { setWalletInput(connectedAddress); setTargetWallet(connectedAddress); setInputError(undefined); } }}
          >
            Verify connected wallet
          </button>
          <div className="rounded-2xl border border-edge p-4">
            <label className="label">Transaction hash</label>
            <input className="input font-mono text-xs" value={transactionInput} onChange={(item) => setTransactionInput(item.target.value)} placeholder="0x…" />
            <button className="btn-ghost mt-3 w-full" disabled={lookupBusy} onClick={verifyTransaction}>{lookupBusy ? "Reading transaction…" : "Find event from transaction"}</button>
          </div>
          {inputError && <p className="text-sm text-rose-400">{inputError}</p>}
          {lookupError && <p className="break-all text-sm text-rose-400">{lookupError}</p>}
        </div>

        <div className="space-y-5">
          {(eventQuery.isLoading || uriQuery.isLoading || claimedQuery.isLoading) && (
            <div className="card animate-pulse opacity-70">Reading onchain verification data…</div>
          )}
          {(eventQuery.error || uriQuery.error || claimedQuery.error) && (
            <div className="card border-rose-500/40 text-rose-300">Could not read this event. Confirm the ID and network.</div>
          )}
          {event && !eventExists && <div className="card">Event #{eventId} does not exist on Base Sepolia.</div>}
          {event && eventExists && !metadata && <div className="card">Event exists, but its metadata could not be decoded. Verification is still shown below.</div>}
          {event && eventExists && metadata && <PoapCard event={event} metadata={metadata} selected={ownerVerified} />}

          {eventExists && (
            <div className={`card ${ownerVerified ? "border-emerald-400/40 bg-emerald-400/10" : "border-gold/30 bg-gold/10"}`}>
              <h2 className="text-xl font-black">{ownerVerified ? "Verified owner" : "Not minted by this wallet"}</h2>
              <p className="mt-2 text-sm opacity-80">
                {ownerVerified
                  ? `${targetWallet} has minted POAP #${eventId}.`
                  : `The contract reports that ${targetWallet ?? "this wallet"} has not minted POAP #${eventId}.`}
              </p>
              <dl className="mt-5 grid gap-3 text-sm md:grid-cols-2">
                <div><dt className="opacity-60">Event ID</dt><dd className="font-mono">{eventId}</dd></div>
                <div><dt className="opacity-60">Chain</dt><dd>Base Sepolia · 84532</dd></div>
                <div><dt className="opacity-60">Wallet</dt><dd className="break-all font-mono">{targetWallet ?? "—"}</dd></div>
                <div><dt className="opacity-60">Contract</dt><dd className="break-all font-mono">{CONTRACT_ADDRESS}</dd></div>
              </dl>
              <div className="mt-5 flex flex-wrap gap-3">
                <a className="btn-ghost" target="_blank" rel="noreferrer" href={`https://sepolia.basescan.org/address/${targetWallet ?? ZERO_ADDRESS}`}>Wallet on BaseScan</a>
                <a className="btn-ghost" target="_blank" rel="noreferrer" href={`https://sepolia.basescan.org/address/${CONTRACT_ADDRESS}#readContract`}>Contract on BaseScan</a>
                <Link className="btn-ghost" href={`/mint?eventId=${eventId}`}>Open mint page</Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Page() {
  return <Suspense fallback={<div className="p-12 opacity-70">Loading verification…</div>}><Verification /></Suspense>;
}
