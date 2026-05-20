"use client";
import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import type { OrderBook } from "@/lib/polymarket/types";
import { cn } from "@/lib/utils";

interface OrderBookTableProps {
  yesBook: OrderBook | null;
  noBook: OrderBook | null;
  loading?: boolean;
}

export function OrderBookTable({ yesBook, noBook, loading }: OrderBookTableProps) {
  const [open, setOpen] = useState(false);
  const [side, setSide] = useState<"YES" | "NO">("YES");

  const book = side === "YES" ? yesBook : noBook;

  return (
    <div className="rounded-lg border border-neutral-200">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium hover:bg-neutral-50 rounded-lg"
      >
        <span>Order Book</span>
        {open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
      </button>
      {open && (
        <div className="border-t border-neutral-200 p-3 space-y-3">
          <div className="flex gap-1">
            {(["YES", "NO"] as const).map((s) => (
              <button
                key={s}
                onClick={() => setSide(s)}
                className={cn(
                  "flex-1 px-3 py-1.5 text-xs font-medium rounded-md transition-colors",
                  side === s
                    ? s === "YES"
                      ? "bg-emerald-100 text-emerald-900"
                      : "bg-rose-100 text-rose-900"
                    : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
                )}
              >
                {s} book
              </button>
            ))}
          </div>

          {loading && <div className="text-xs text-neutral-400 text-center py-2">Loading…</div>}

          {!loading && book && (
            <div className="grid grid-cols-2 gap-3 text-xs">
              <Side title="Bids" levels={book.bids.slice(0, 5)} color="text-emerald-700" />
              <Side title="Asks" levels={book.asks.slice(0, 5)} color="text-rose-700" />
            </div>
          )}

          {!loading && !book && (
            <div className="text-xs text-neutral-400 text-center py-2">No book data</div>
          )}
        </div>
      )}
    </div>
  );
}

function Side({
  title,
  levels,
  color,
}: {
  title: string;
  levels: { price: string; size: string }[];
  color: string;
}) {
  return (
    <div>
      <div className={cn("text-[10px] uppercase tracking-wide font-semibold mb-1", color)}>
        {title}
      </div>
      <div className="space-y-1">
        <div className="flex justify-between text-[10px] text-neutral-400">
          <span>Price</span>
          <span>Size</span>
        </div>
        {levels.length === 0 && <div className="text-neutral-400 text-[11px]">—</div>}
        {levels.map((l, i) => (
          <div key={i} className="flex justify-between tabular-nums">
            <span className={color}>{(parseFloat(l.price) * 100).toFixed(1)}¢</span>
            <span className="text-neutral-600">{parseFloat(l.size).toFixed(0)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
