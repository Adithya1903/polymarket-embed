"use client";
import { useState, useMemo } from "react";
import { useAccount, useWalletClient } from "wagmi";
import { useConnectModal } from "@rainbow-me/rainbowkit";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { buildOrder, signOrder } from "@/lib/polymarket/order-signing";
import type { PolymarketMarket, SignedOrder } from "@/lib/polymarket/types";

interface OrderDialogProps {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  market: PolymarketMarket | null;
  side: "YES" | "NO";
  initialPriceCents: number;
  onSigned: (order: SignedOrder) => void;
}

export function OrderDialog({
  open,
  onOpenChange,
  market,
  side,
  initialPriceCents,
  onSigned,
}: OrderDialogProps) {
  const [shares, setShares] = useState(100);
  const [priceCents, setPriceCents] = useState(initialPriceCents);
  const [signing, setSigning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { address, isConnected } = useAccount();
  const { data: walletClient } = useWalletClient();
  const { openConnectModal } = useConnectModal();

  const total = useMemo(() => (shares * priceCents) / 100, [shares, priceCents]);
  const tokenId = market?.clobTokenIds[side === "YES" ? 0 : 1];

  async function handleSign() {
    setError(null);
    if (!isConnected || !walletClient || !address) {
      openConnectModal?.();
      return;
    }
    if (!tokenId) {
      setError("Missing token id for this market");
      return;
    }
    setSigning(true);
    try {
      const order = buildOrder({
        maker: address,
        tokenId,
        shares,
        limitPriceCents: priceCents,
        side: "BUY",
      });
      const signed = await signOrder(walletClient, order);
      onSigned(signed);
      onOpenChange(false);
    } catch (err: any) {
      const msg = err?.shortMessage || err?.message || "Signing failed";
      if (msg.toLowerCase().includes("reject") || msg.toLowerCase().includes("denied")) {
        setError("Order canceled");
      } else {
        setError(msg);
      }
    } finally {
      setSigning(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            Buy {side} —{" "}
            <span className="text-neutral-500 font-normal">{market?.question}</span>
          </DialogTitle>
          <DialogDescription>
            Construct and sign an EIP-712 order. Signing only — not submitted.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <Field label="Shares">
            <Input
              type="number"
              min={1}
              value={shares}
              onChange={(e) => setShares(Math.max(1, Number(e.target.value) || 0))}
            />
          </Field>
          <Field label="Limit price (¢)">
            <Input
              type="number"
              min={1}
              max={99}
              value={priceCents}
              onChange={(e) =>
                setPriceCents(Math.min(99, Math.max(1, Number(e.target.value) || 0)))
              }
            />
          </Field>

          <div className="rounded-md bg-neutral-50 border border-neutral-200 p-3 text-sm space-y-1">
            <div className="flex justify-between">
              <span className="text-neutral-500">You pay</span>
              <span className="font-semibold tabular-nums">${total.toFixed(2)} USDC</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-500">You receive</span>
              <span className="tabular-nums">{shares} {side} shares</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-500">Max payout</span>
              <span className="tabular-nums">${shares.toFixed(2)}</span>
            </div>
          </div>

          {error && (
            <div className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-md px-3 py-2">
              {error}
            </div>
          )}

          <Button
            onClick={handleSign}
            disabled={signing}
            variant={side === "YES" ? "yes" : "no"}
            className="w-full"
          >
            {signing
              ? "Awaiting signature…"
              : !isConnected
              ? "Connect wallet to sign"
              : "Sign order"}
          </Button>
          <p className="text-[10px] text-neutral-400 text-center">
            Wallet will sign EIP-712 typed data. No transaction will be broadcast.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1">
      <span className="text-xs font-medium text-neutral-600">{label}</span>
      {children}
    </label>
  );
}
