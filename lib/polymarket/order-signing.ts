import type { WalletClient } from "viem";
import { ORDER_DOMAIN, ORDER_TYPES } from "./constants";
import type { OrderSide, SignedOrder, UnsignedOrder } from "./types";

function randomSalt(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  let hex = "0x";
  for (let i = 0; i < bytes.length; i++) {
    hex += bytes[i].toString(16).padStart(2, "0");
  }
  return BigInt(hex).toString();
}

interface BuildOrderArgs {
  maker: `0x${string}`;
  tokenId: string;
  shares: number;
  limitPriceCents: number;
  side: OrderSide;
  expirationSeconds?: number;
}

const USDC_DECIMALS = 6;
const SHARE_DECIMALS = 6;

function toUnits(amount: number, decimals: number): string {
  const factor = 10 ** decimals;
  return BigInt(Math.round(amount * factor)).toString();
}

export function buildOrder({
  maker,
  tokenId,
  shares,
  limitPriceCents,
  side,
  expirationSeconds = 24 * 60 * 60,
}: BuildOrderArgs): UnsignedOrder {
  const price = limitPriceCents / 100;
  const usdc = shares * price;

  const makerAmount =
    side === "BUY" ? toUnits(usdc, USDC_DECIMALS) : toUnits(shares, SHARE_DECIMALS);
  const takerAmount =
    side === "BUY" ? toUnits(shares, SHARE_DECIMALS) : toUnits(usdc, USDC_DECIMALS);

  const expiration = Math.floor(Date.now() / 1000) + expirationSeconds;

  return {
    salt: randomSalt(),
    maker,
    signer: maker,
    taker: "0x0000000000000000000000000000000000000000",
    tokenId,
    makerAmount,
    takerAmount,
    expiration: expiration.toString(),
    nonce: "0",
    feeRateBps: "0",
    side: side === "BUY" ? 0 : 1,
    signatureType: 0,
  };
}

export async function signOrder(
  walletClient: WalletClient,
  order: UnsignedOrder
): Promise<SignedOrder> {
  const account = walletClient.account;
  if (!account) throw new Error("Wallet not connected");

  const signature = await walletClient.signTypedData({
    account,
    domain: ORDER_DOMAIN,
    types: ORDER_TYPES as any,
    primaryType: "Order",
    message: {
      salt: BigInt(order.salt),
      maker: order.maker,
      signer: order.signer,
      taker: order.taker,
      tokenId: BigInt(order.tokenId),
      makerAmount: BigInt(order.makerAmount),
      takerAmount: BigInt(order.takerAmount),
      expiration: BigInt(order.expiration),
      nonce: BigInt(order.nonce),
      feeRateBps: BigInt(order.feeRateBps),
      side: order.side,
      signatureType: order.signatureType,
    } as any,
  });

  return { ...order, signature };
}
