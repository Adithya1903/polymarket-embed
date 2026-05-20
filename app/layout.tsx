import type { Metadata } from "next";
import "./globals.css";
import { Web3Providers } from "@/components/providers/wagmi-provider";

export const metadata: Metadata = {
  title: "PolymarketEmbed",
  description: "A drop-in widget for any site to display and trade Polymarket markets.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="antialiased bg-neutral-50 text-neutral-900">
        <Web3Providers>{children}</Web3Providers>
      </body>
    </html>
  );
}
