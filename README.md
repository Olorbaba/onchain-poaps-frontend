# Onchain POAPs Frontend

An MIT-licensed Next.js website and Farcaster Mini App for fully onchain POAPs on Base. It supports creation, public minting, Merkle allowlists, creator signatures, batch minting, live metadata decoding, QR distribution, and an owner gallery.

## Features
- Register all supported contract fields with inline SVG validation and SVGO optimization
- Mint using public access, Merkle proofs, creator signatures, or creator batch transfers
- Generate and download sorted Merkle roots and proofs from plain address lists
- Issue recipient signatures and printable QR codes
- Browse owned POAPs decoded directly from onchain metadata
- Farcaster Mini App manifest under `src/app/.well-known/farcaster.json`

## Development

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`. Connect a wallet, switch to Base Sepolia for testing, and fund test transactions with Base Sepolia ETH.

## Production

```bash
npm install --omit=dev
npm run build
npm start
```

Set `NEXT_PUBLIC_SITE_URL` and `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID` in your host environment. The current production deployment targets Base Sepolia contract `0xC3249356a483fbe17d5355D39105D2eA666d9de6`; update `src/lib/contract.ts` and `src/lib/wagmi.tsx` for another deployment.

## Farcaster Mini App

The Mini App is served from the same deployment. Before submitting the manifest to Farcaster, replace the three `REPLACE_WITH_FARCASTER_SIGNED_*` values in `public/.well-known/farcaster.json` using Farcaster's manifest signing flow, then redeploy and publish `https://onchain-poaps-frontend.vercel.app/` as the Mini App URL.

## Contract
- Source: [onchain-poaps](https://github.com/jvaleskadevs/onchain-poaps)
- Base Sepolia: `0xC3249356a483fbe17d5355D39105D2eA666d9de6`

## Repository

[github.com/Olorbaba/onchain-poaps-frontend](https://github.com/Olorbaba/onchain-poaps-frontend)

The frontend does not modify or fork the supplied contract.
