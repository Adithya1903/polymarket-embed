"use client";
import { useState } from "react";
import { Check, Copy } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { SignedOrder } from "@/lib/polymarket/types";

interface SignedOrderPreviewProps {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  order: SignedOrder | null;
}

export function SignedOrderPreview({ open, onOpenChange, order }: SignedOrderPreviewProps) {
  const [copied, setCopied] = useState(false);

  if (!order) return null;

  const json = JSON.stringify(order, null, 2);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-emerald-700">
            <Check className="h-5 w-5" />
            Order Signed (Demo Mode)
          </DialogTitle>
          <DialogDescription>
            This is the EIP-712 signed payload that would be submitted to Polymarket&apos;s CLOB in
            production. This demo stops at signing — no order is actually placed.
          </DialogDescription>
        </DialogHeader>

        <pre className="text-[11px] bg-neutral-900 text-neutral-100 rounded-md p-3 max-h-72 overflow-auto font-mono leading-relaxed">
          {json}
        </pre>

        <div className="flex justify-end gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              navigator.clipboard.writeText(json);
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            }}
          >
            {copied ? <Check className="h-3.5 w-3.5 mr-1" /> : <Copy className="h-3.5 w-3.5 mr-1" />}
            {copied ? "Copied" : "Copy JSON"}
          </Button>
          <Button size="sm" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
