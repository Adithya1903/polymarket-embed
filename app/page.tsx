import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { fetchActiveMarkets } from "@/lib/polymarket/api";

export const revalidate = 60;

async function pickDefaultSlug(): Promise<string> {
  try {
    const markets = await fetchActiveMarkets(5);
    return markets[0]?.slug || "";
  } catch {
    return "";
  }
}

export default async function Home() {
  const defaultSlug = await pickDefaultSlug();
  const embedHref = defaultSlug ? `/embed?slug=${defaultSlug}` : "/embed";

  return (
    <main className="min-h-screen px-6 py-16 flex items-center justify-center">
      <div className="max-w-3xl w-full space-y-12">
        <header className="space-y-4 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-neutral-100 text-xs text-neutral-600">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            Live demo · Polygon mainnet
          </div>
          <h1 className="text-5xl font-bold tracking-tight">PolymarketEmbed</h1>
          <p className="text-lg text-neutral-600 max-w-xl mx-auto">
            A drop-in widget for any site to display and trade Polymarket markets. Built with viem,
            wagmi, and RainbowKit.
          </p>
          <div className="flex flex-wrap gap-2 justify-center pt-2">
            <Button asChild>
              <Link href="/demo">View Demo Embed →</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href={embedHref}>Browse Markets</Link>
            </Button>
            <Button asChild variant="ghost">
              <a
                href="https://github.com/your-handle/polymarket-embed"
                target="_blank"
                rel="noreferrer"
              >
                View Source
              </a>
            </Button>
          </div>
        </header>

        <div className="grid sm:grid-cols-3 gap-4">
          <Step n={1} title="Fetch live markets" body="Direct calls to Polymarket's public Gamma + CLOB APIs. No backend required." />
          <Step n={2} title="Display order book" body="Real-time bids and asks, polled every 10 seconds. YES and NO sides." />
          <Step n={3} title="Sign orders with the user's wallet" body="EIP-712 typed-data signing via viem. The widget owns the UX; the user owns the keys." />
        </div>

        <Card>
          <CardContent className="pt-6 text-sm text-neutral-600 space-y-2">
            <p className="font-medium text-neutral-900">How third parties integrate</p>
            <p>Drop an iframe on any page. That&apos;s the entire integration:</p>
            <pre className="bg-neutral-900 text-neutral-100 rounded-md p-3 text-[11px] font-mono overflow-x-auto">
{`<iframe
  src="https://polymarket-embed.vercel.app/embed?slug=will-bitcoin-hit-200k"
  width="500"
  height="540"
  frameborder="0"
></iframe>`}
            </pre>
          </CardContent>
        </Card>

        <footer className="text-xs text-neutral-500 text-center pt-4 border-t border-neutral-200">
          Data from Polymarket public APIs · Built with viem + RainbowKit · Demo only — orders are
          signed but not submitted to mainnet.
        </footer>
      </div>
    </main>
  );
}

function Step({ n, title, body }: { n: number; title: string; body: string }) {
  return (
    <Card>
      <CardContent className="pt-6 space-y-2">
        <div className="w-7 h-7 rounded-full bg-neutral-900 text-white text-xs font-semibold flex items-center justify-center">
          {n}
        </div>
        <div className="font-medium text-sm">{title}</div>
        <p className="text-xs text-neutral-600 leading-relaxed">{body}</p>
      </CardContent>
    </Card>
  );
}
