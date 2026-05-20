import Link from "next/link";
import { MarketWidget } from "@/components/widget/market-widget";
import { fetchActiveMarkets } from "@/lib/polymarket/api";
import { Card, CardContent } from "@/components/ui/card";
import { formatCents, formatUsd } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function EmbedPage({
  searchParams,
}: {
  searchParams: { slug?: string };
}) {
  const slug = searchParams.slug;

  if (slug) {
    return (
      <main className="min-h-screen p-4 flex items-center justify-center bg-neutral-50">
        <MarketWidget slug={slug} />
      </main>
    );
  }

  let markets: Awaited<ReturnType<typeof fetchActiveMarkets>> = [];
  let error: string | null = null;
  try {
    markets = await fetchActiveMarkets(10);
  } catch (e: any) {
    error = e?.message || "Failed to load markets";
  }

  return (
    <main className="min-h-screen px-6 py-12">
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Browse markets</h1>
          <p className="text-sm text-neutral-600">
            Pick a market to load the embeddable widget. The URL pattern is{" "}
            <code className="text-xs bg-neutral-100 px-1.5 py-0.5 rounded">/embed?slug=…</code>
          </p>
        </div>

        {error && <div className="text-sm text-rose-600">{error}</div>}

        <div className="space-y-2">
          {markets.map((m) => {
            const yes = parseFloat(m.outcomePrices[0] || "0");
            return (
              <Link key={m.slug} href={`/embed?slug=${m.slug}`}>
                <Card className="hover:border-neutral-400 transition-colors cursor-pointer">
                  <CardContent className="pt-4 pb-4 flex items-center gap-3">
                    {m.image && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={m.image} alt="" className="w-10 h-10 rounded-md object-cover" />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium line-clamp-2">{m.question}</div>
                      <div className="text-[11px] text-neutral-500 mt-0.5">
                        {formatUsd(m.volume)} vol · {formatUsd(m.volume24hr)} 24h
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-emerald-700 tabular-nums">
                        {formatCents(yes)}
                      </div>
                      <div className="text-[10px] text-neutral-500">YES</div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>
    </main>
  );
}
