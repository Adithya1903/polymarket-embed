export interface PolymarketMarket {
  slug: string;
  question: string;
  description?: string;
  outcomes: string[];
  outcomePrices: string[];
  clobTokenIds: string[];
  conditionId: string;
  volume: number;
  volume24hr: number;
  liquidity: number;
  endDate: string;
  image?: string;
  active: boolean;
  closed: boolean;
}

export interface OrderBookLevel {
  price: string;
  size: string;
}

export interface OrderBook {
  market: string;
  asset_id: string;
  bids: OrderBookLevel[];
  asks: OrderBookLevel[];
  timestamp?: string;
}

export type OrderSide = "BUY" | "SELL";

export interface UnsignedOrder {
  salt: string;
  maker: `0x${string}`;
  signer: `0x${string}`;
  taker: `0x${string}`;
  tokenId: string;
  makerAmount: string;
  takerAmount: string;
  expiration: string;
  nonce: string;
  feeRateBps: string;
  side: 0 | 1;
  signatureType: 0;
}

export interface SignedOrder extends UnsignedOrder {
  signature: `0x${string}`;
}
