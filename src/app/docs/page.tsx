import Link from "next/link";

const sections = [
  { id: "quickstart", title: "Quickstart" },
  { id: "creating", title: "Creating a POAP" },
  { id: "svg", title: "SVG requirements" },
  { id: "metadata", title: "Metadata & storage" },
  { id: "distribution", title: "Distribution methods" },
  { id: "allowlists", title: "Allowlists & proofs" },
  { id: "signatures", title: "Signature minting & QR" },
  { id: "deadlines", title: "Deadlines & permissions" },
  { id: "verify", title: "Verify mints" }
];

export default function DocsPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <h1 className="section-title">Documentation</h1>
      <p className="mt-4 max-w-3xl text-lg opacity-75">Everything needed to run an onchain event, from artwork to recipient distribution. The contract address on Base Sepolia is <code className="rounded bg-white/10 px-2 py-1">0xC3249356a483fbe17d5355D39105D2eA666d9de6</code>.</p>
      <div className="mt-12 grid gap-10 lg:grid-cols-[240px_1fr]">
        <nav className="card h-fit"><ul className="space-y-3">{sections.map((section) => (<li key={section.id}><a href={`#${section.id}`} className="font-semibold opacity-70 transition hover:text-cyan hover:opacity-100">{section.title}</a></li>))}</ul></nav>
        <div className="space-y-14">
          <section id="quickstart"><h2 className="text-3xl font-black">Quickstart</h2>
            <ol className="mt-5 list-decimal space-y-3 pl-6"><li><Link href="/create" className="text-cyan underline">Create a POAP</Link> with valid SVG art.</li><li>Choose whether it starts public and soulbound.</li><li>Open the creator manager to distribute access.</li><li>Mint through public, allowlist, signature, or batch flow.</li><li>View the result in your collection.</li></ol></section>
          <section id="creating"><h2 className="text-3xl font-black">Creating a POAP</h2><p className="mt-4">Registration calls <code>registerEvent()</code>. Names can be 1–128 characters, descriptions up to 512, location and URL up to 128 each. Flags encode soulbound/public state. Allowlist roots start at zero and may be set once later.</p></section>
          <section id="svg"><h2 className="text-3xl font-black">SVG requirements</h2><p className="mt-4">Use complete SVG markup with <code>xmlns=&quot;http://www.w3.org/2000/svg&quot;</code>. Avoid scripts, foreign objects, remote images, external CSS, animations that require JS, and huge base64 raster payloads. Use the built-in SVGO optimizer; target less than 120 KB before gas estimation.</p></section>
          <section id="metadata"><h2 className="text-3xl font-black">Metadata & storage</h2><p className="mt-4">The contract stores Base64 SVG via SSTORE2 and returns ERC-1155 metadata as a data URI containing name, description, image, event attributes, creator, multichain ID, and external URL. Nothing is uploaded to IPFS or HTTP hosting.</p></section>
          <section id="distribution"><h2 className="text-3xl font-black">Distribution methods</h2>
            <div className="mt-6 grid gap-5 md:grid-cols-2">
              {[["Public", "Anyone can mint while enabled. Creator can open/close only for 30 days."], ["Allowlist", "Only Merkle-proof recipients can mint. No contract deadline once configured."], ["Signature", "Creator signs recipient addresses. Valid for 37 days after registration."], ["Creator batch", "Creator sends directly to up to 101 recipients per call during 30 days."]].map(([title, text]) => (<div key={title} className="card"><h3 className="text-xl font-bold">{title}</h3><p className="mt-2 opacity-70">{text}</p></div>))}
            </div></section>
          <section id="allowlists"><h2 className="text-3xl font-black">Allowlists & proofs</h2><p className="mt-4">Each address becomes a keccak256 packed-address leaf. Leaves and pairs are sorted for compatibility with OpenZeppelin MerkleProof. Paste one address per line in Manager → Allowlist. The app downloads JSON with root and per-address proof arrays. Recipients either paste their proof into the mint page or receive a direct link if you extend distribution.</p></section>
          <section id="signatures"><h2 className="text-3xl font-black">Signature minting & QR</h2><p className="mt-4">The signed digest is <code>keccak256(abi.encodePacked(eventId, chainId, recipient))</code>, then Ethereum personal-sign format. Generate signatures from the creator wallet, export the JSON, and share only the matching signature with each recipient. For live events use Manager → QR code. Attendees scan, connect, verify the preview, and mint before day 37.</p></section>
          <section id="deadlines"><h2 className="text-3xl font-black">Deadlines & permissions</h2><ul className="mt-4 space-y-2"><li>• Public status changes, root setting, and batch mint: first 30 days.</li><li>• Signature redemption: first 37 days (30-day lock + 7-day grace).</li><li>• Public and allowlist minting themselves have no registration-age deadline.</li><li>• Only the original creator controls configuration and batch minting.</li></ul></section>
          <section id="sharing"><h2 className="text-3xl font-black">Sharing & direct links</h2>
            <p className="mt-4">Successful registration decodes the contract's <code>NewEvent</code> log and creates a direct link such as <code>/mint?eventId=123</code>. The success panel can copy the link, open it, send a Farcaster cast in Mini App mode, or open Warpcast on the web.</p>
            <p className="mt-3">Public casts should say “public mint is open.” Allowlist-only casts should say “eligible wallets only.” Signature links remain private because each signature is tied to one recipient.</p>
          </section>
          <section id="gallery"><h2 className="text-3xl font-black">Gallery discovery</h2><p className="mt-4">The gallery reads <code>NewMint</code> logs for the connected wallet, loads each event and metadata URI, then calls <code>hasClaimed()</code> to distinguish current ownership from a historic log. Metadata decode failures do not hide the item.</p></section>
          <section id="verify"><h2 className="text-3xl font-black">Verify mints</h2><p className="mt-4">Use <Link href="/verify" className="text-cyan underline">Verify</Link> with a wallet and event ID, the connected wallet, or a transaction hash. The page checks event existence, calls <code>hasClaimed()</code>, decodes artwork when possible, and links to BaseScan for independent confirmation.</p></section>
        </div>
      </div>
    </div>
  );
}
