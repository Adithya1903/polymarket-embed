import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatUsd(n: number): string {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(0)}K`;
  return `$${n.toFixed(0)}`;
}

export function formatCents(price: number): string {
  return `${Math.round(price * 100)}¢`;
}

export function relativeTime(iso: string): string {
  const end = new Date(iso).getTime();
  const now = Date.now();
  const diffMs = end - now;
  if (diffMs <= 0) return "ended";
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (days >= 1) return `ends in ${days} day${days === 1 ? "" : "s"}`;
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  if (hours >= 1) return `ends in ${hours}h`;
  const minutes = Math.floor(diffMs / (1000 * 60));
  return `ends in ${minutes}m`;
}
