"use client";
import { useEffect, useState, useCallback } from "react";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { PriceTiles } from "./price-tiles";
import { OrderBookTable } from "./order-book-table";
import { OrderDialog } from "./order-dialog";
import { SignedOrderPreview } from "./signed-order-preview";
import { fetchMarketBySlug, fetchOrderBook } from "@/lib/polymarket/api";
import type { OrderBook, PolymarketMarket, SignedOrder } from "@/lib/polymarket/types";
import { formatUsd, relativeTime } from "@/lib/utils";

interface MarketWidgetProps {
  slug: string;
}

export function MarketWidget({ slug }: MarketWidgetProps) {
  const [market, setMarket] = useState<PolymarketMarket | null>(null);
  const [yesBook, setYesBook] = useState<OrderBook | null>(null);
  const [noBook, setNoBook] = useState<OrderBook | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [orderOpen, setOrderOpen] = useState(false);
  const [side, setSide] = useState<"YES" | "NO">("YES");
  const [signed, setSigned] = useState<SignedOrder | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const m = await fetchMarketBySlug(slug);
      if (!m) {
        setError("Market not found");
        return;
      }
      setMarket(m);
      const [yes, no] = await Promise.all([
        fetchOrderBook(m.clobTokenIds[0]).catch(() => null),
        fetchOrderBook(m.clobTokenIds[1]).catch(() => null),
      ]);
      setYesBook(yes);
      setNoBook(no);
    } catch (e: any) {
      setError(e?.message || "Failed to load market");
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!market) return;
    const interval = setInterval(async () => {
      const [yes, no] = await Promise.all([
        fetchOrderBook(market.clobTokenIds[0]).catch(() => null),
        fetchOrderBook(market.clobTokenIds[1]).catch(() => null),
      ]);
      setYesBook(yes);
      setNoBook(no);
    }, 10000);
    return () => clearInterval(interval);
  }, [market]);

  if (loading) {
    return (
      <Card className="w-full max-w-[500px] p-4 space-y-4">
        <Skeleton className="h-12 w-full" />
        <div className="grid grid-cols-2 gap-3">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
        <Skeleton className="h-12 w-full" />
      </Card>
    );
  }

  if (error || !market) {
    return (
      <Card className="w-full max-w-[500px] p-6 space-y-3">
        <div className="text-sm text-rose-600">{error || "Market not available"}</div>
        <Button size="sm" variant="outline" onClick={load}>
          Try again
        </Button>
      </Card>
    );
  }

  const yesPrice = parseFloat(market.outcomePrices[0] || "0");
  const noPrice = parseFloat(market.outcomePrices[1] || "0");

  return (
    <>
      <Card className="w-full max-w-[500px] p-4 space-y-4">
        <div className="flex items-start gap-3">
          {market.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={market.image}
              alt=""
              className="w-12 h-12 rounded-lg object-cover flex-shrink-0 border border-neutral-200"
            />
          )}
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-semibold leading-snug line-clamp-2">
              {market.question}
            </h3>
            <div className="flex items-center gap-2 mt-1">
              <Badge className="text-[10px] py-0">{relativeTime(market.endDate)}</Badge>
              <span className="text-[10px] text-neutral-400">Polymarket</span>
            </div>
          </div>
          <div className="flex-shrink-0">
            <ConnectButton.Custom>
              {({ account, openConnectModal, openAccountModal }) => (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={account ? openAccountModal : openConnectModal}
                >
                  {account ? account.displayName : "Connect"}
                </Button>
              )}
            </ConnectButton.Custom>
          </div>
        </div>

        <PriceTiles
          yesPrice={yesPrice}
          noPrice={noPrice}
          onBuy={(s) => {
            setSide(s);
            setOrderOpen(true);
          }}
        />

        <div className="flex items-center justify-between text-[11px] text-neutral-500 px-1">
          <span>{formatUsd(market.volume)} volume</span>
          <span>·</span>
          <span>{formatUsd(market.volume24hr)} 24h</span>
          <span>·</span>
          <span>{formatUsd(market.liquidity)} liquidity</span>
        </div>

        <OrderBookTable yesBook={yesBook} noBook={noBook} />

        <p className="text-[10px] text-neutral-400 text-center pt-1">
          Demo widget · Orders signed but not submitted
        </p>
      </Card>

      <OrderDialog
        open={orderOpen}
        onOpenChange={setOrderOpen}
        market={market}
        side={side}
        initialPriceCents={Math.max(
          1,
          Math.round((side === "YES" ? yesPrice : noPrice) * 100)
        )}
        onSigned={(o) => {
          setSigned(o);
          setPreviewOpen(true);
        }}
      />

      <SignedOrderPreview open={previewOpen} onOpenChange={setPreviewOpen} order={signed} />
    </>
  );
}
