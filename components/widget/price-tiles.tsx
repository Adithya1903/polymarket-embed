"use client";
import { Button } from "@/components/ui/button";
import { cn, formatCents } from "@/lib/utils";

interface PriceTilesProps {
  yesPrice: number;
  noPrice: number;
  onBuy: (side: "YES" | "NO") => void;
  disabled?: boolean;
}

export function PriceTiles({ yesPrice, noPrice, onBuy, disabled }: PriceTilesProps) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <Tile
        label="YES"
        price={yesPrice}
        accent="emerald"
        onBuy={() => onBuy("YES")}
        disabled={disabled}
      />
      <Tile
        label="NO"
        price={noPrice}
        accent="rose"
        onBuy={() => onBuy("NO")}
        disabled={disabled}
      />
    </div>
  );
}

function Tile({
  label,
  price,
  accent,
  onBuy,
  disabled,
}: {
  label: string;
  price: number;
  accent: "emerald" | "rose";
  onBuy: () => void;
  disabled?: boolean;
}) {
  const isEmerald = accent === "emerald";
  return (
    <div
      className={cn(
        "rounded-lg border p-4 flex flex-col gap-3",
        isEmerald ? "border-emerald-200 bg-emerald-50" : "border-rose-200 bg-rose-50"
      )}
    >
      <div className="flex items-baseline justify-between">
        <span
          className={cn(
            "text-xs font-semibold tracking-wide uppercase",
            isEmerald ? "text-emerald-700" : "text-rose-700"
          )}
        >
          {label}
        </span>
        <span
          className={cn(
            "text-2xl font-bold tabular-nums",
            isEmerald ? "text-emerald-900" : "text-rose-900"
          )}
        >
          {formatCents(price)}
        </span>
      </div>
      <Button
        variant={isEmerald ? "yes" : "no"}
        size="sm"
        onClick={onBuy}
        disabled={disabled}
        className="w-full"
      >
        Buy {label}
      </Button>
    </div>
  );
}
