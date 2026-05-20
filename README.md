# PolymarketEmbed

A drop-in widget for any third-party site to display and trade Polymarket markets. Portfolio demo built for a DevRel / Integration Engineer application.

**Live demo:** https://widget-blond.vercel.app

## What this is

A 500px-wide embeddable widget that shows a live Polymarket market — question, YES/NO prices, volume, order book — and lets users build, sign, and review a Polymarket order using their own wallet.

Three pages:

- `/` — landing page explaining the demo
- `/embed?slug={marketSlug}` — the actual embeddable widget (iframe-friendly)
- `/demo` — a fake third-party site (`SportsNewsDaily`) showing how the widget gets dropped in

## What this is NOT

**Orders are signed but never submitted to the Polymarket CLOB.** When the user clicks "Sign Order," the EIP-712 typed-data signature flow runs against their wallet — but instead of POSTing the signed order to `clob.polymarket.com/order`, the app opens a modal showing the signed JSON payload labeled _"This is what would be submitted in production."_

This boundary is intentional: it proves the integration pattern (data fetching, order construction, EIP-712 signing) without requiring a funded wallet, API credentials, or risk of placing real trades. Wiring the final POST is a five-percent additional step.

Also out of scope: portfolio tracking, position management, P&L, CTF mint/redeem, WebSocket order book streaming (REST polled every 10s instead).

## Stack

- Next.js 14 (App Router) + TypeScript + Tailwind
- viem 2.x for EIP-712 signing
- wagmi + RainbowKit for wallet UX (Polygon mainnet only)
- shadcn-style UI primitives
- Polymarket Gamma API (`gamma-api.polymarket.com`) for markets, CLOB API (`clob.polymarket.com`) for order books

## Run locally

```bash
npm install --legacy-peer-deps
npm run dev
```

Open `http://localhost:3000`.

Optional: set `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID` in `.env.local` for WalletConnect support. Falls back to a placeholder if missing (MetaMask / injected still work).

## Integrate as iframe

```html
<iframe
  src="https://polymarket-embed.vercel.app/embed?slug=will-bitcoin-hit-200k-by-end-of-2026"
  width="500"
  height="560"
  frameborder="0"
></iframe>
```

The `/embed` route sets `frame-ancestors *` so it can be embedded anywhere.

## Order signing details

EIP-712 typed data per the Polymarket CTF Exchange schema:

- Domain: `Polymarket CTF Exchange`, chain 137, verifying contract `0x4bFb41d5B3570DeFd03C39a9A4D8dE6Bd8B8982E`
- Order struct: `salt, maker, signer, taker, tokenId, makerAmount, takerAmount, expiration, nonce, feeRateBps, side, signatureType`
- USDC and share amounts use 6 decimals
- `taker = 0x0` (open order), `signatureType = 0` (EOA), `feeRateBps = 0`, `nonce = 0` (in prod, fetched from the exchange contract)

See `lib/polymarket/order-signing.ts`.

## Deploy

```bash
vercel
```

The default Next.js Vercel config works out of the box.
