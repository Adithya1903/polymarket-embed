import { CLOB_API, GAMMA_API } from "./constants";
import type { OrderBook, PolymarketMarket } from "./types";

function parseMaybeJsonArray(v: unknown): string[] {
  if (Array.isArray(v)) return v as string[];
  if (typeof v === "string") {
    try {
      const parsed = JSON.parse(v);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}

function normalizeMarket(raw: any): PolymarketMarket {
  return {
    slug: raw.slug,
    question: raw.question,
    description: raw.description,
    outcomes: parseMaybeJsonArray(raw.outcomes),
    outcomePrices: parseMaybeJsonArray(raw.outcomePrices),
    clobTokenIds: parseMaybeJsonArray(raw.clobTokenIds),
    conditionId: raw.conditionId,
    volume: parseFloat(raw.volume ?? "0"),
    volume24hr: parseFloat(raw.volume24hr ?? "0"),
    liquidity: parseFloat(raw.liquidity ?? "0"),
    endDate: raw.endDate,
    image: raw.image,
    active: raw.active,
    closed: raw.closed,
  };
}

export async function fetchActiveMarkets(limit = 20): Promise<PolymarketMarket[]> {
  const url = `${GAMMA_API}/markets?active=true&closed=false&limit=${limit}&order=volume24hr&ascending=false`;
  const res = await fetch(url, { next: { revalidate: 60 } });
  if (!res.ok) throw new Error(`Gamma API ${res.status}`);
  const data = await res.json();
  return (Array.isArray(data) ? data : []).map(normalizeMarket);
}

export async function fetchMarketBySlug(slug: string): Promise<PolymarketMarket | null> {
  const url = `${GAMMA_API}/markets?slug=${encodeURIComponent(slug)}`;
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`Gamma API ${res.status}`);
  const data = await res.json();
  const arr = Array.isArray(data) ? data : [];
  if (arr.length === 0) return null;
  return normalizeMarket(arr[0]);
}

export async function fetchOrderBook(tokenId: string): Promise<OrderBook> {
  const url = `${CLOB_API}/book?token_id=${tokenId}`;
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`CLOB book ${res.status}`);
  return res.json();
}

export async function fetchPrice(tokenId: string, side: "BUY" | "SELL"): Promise<number> {
  const url = `${CLOB_API}/price?token_id=${tokenId}&side=${side}`;
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`CLOB price ${res.status}`);
  const data = await res.json();
  return parseFloat(data.price ?? "0");
}
