import { fetchActiveMarkets } from "@/lib/polymarket/api";

export const revalidate = 60;

export default async function DemoPage() {
  let slug = "";
  try {
    const markets = await fetchActiveMarkets(5);
    slug = markets[0]?.slug || "";
  } catch {}

  const iframeSrc = slug ? `/embed?slug=${slug}` : "/embed";

  return (
    <div className="min-h-screen bg-white">
      <nav className="border-b border-neutral-200 bg-white sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-lg">
            <span className="w-7 h-7 bg-indigo-600 text-white rounded flex items-center justify-center text-sm">
              S
            </span>
            SportsNewsDaily
          </div>
          <div className="flex gap-6 text-sm text-neutral-600">
            <a className="hover:text-neutral-900">Politics</a>
            <a className="hover:text-neutral-900">Sports</a>
            <a className="hover:text-neutral-900">Markets</a>
            <a className="hover:text-neutral-900">Subscribe</a>
          </div>
        </div>
      </nav>

      <article className="max-w-2xl mx-auto px-6 py-12 space-y-6">
        <div className="space-y-2">
          <div className="text-xs uppercase tracking-wider text-indigo-600 font-semibold">
            Featured · Live odds
          </div>
          <h1 className="text-4xl font-bold tracking-tight leading-tight">
            The biggest unresolved questions of the year — and where the markets are pricing them
          </h1>
          <div className="text-sm text-neutral-500">
            By J. Reporter · {new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
          </div>
        </div>

        <p className="text-lg leading-relaxed text-neutral-700">
          Prediction markets have quietly grown into one of the most-watched indicators of public
          sentiment. Unlike polls, they aggregate the views of people willing to put real money on
          the line — and the prices they produce often outperform traditional forecasting models in
          accuracy and timeliness.
        </p>

        <p className="leading-relaxed text-neutral-700">
          The market below is one of the most active on Polymarket. Traders are pricing in live
          information from news cycles, polling data, and on-the-ground reporting. As the
          underlying conditions change, the price shifts in real time. You can place a position
          directly from this page — no account, no signup, just your wallet.
        </p>

        <figure className="my-10">
          <div className="flex justify-center">
            <iframe
              src={iframeSrc}
              width="500"
              height="560"
              className="border border-neutral-200 rounded-xl shadow-sm bg-white"
              title="Polymarket embed"
            />
          </div>
          <figcaption className="text-center text-sm text-neutral-500 mt-3 italic">
            Live odds from Polymarket — trade directly without leaving this page.
          </figcaption>
        </figure>

        <p className="leading-relaxed text-neutral-700">
          The mechanics are straightforward: each market resolves to either YES or NO, and the
          share price reflects the market&apos;s implied probability of YES. A share trading at 42¢
          implies a 42% chance — and pays out $1 if YES resolves true.
        </p>

        <p className="leading-relaxed text-neutral-700">
          What makes Polymarket different from a traditional sportsbook is that the price is set by
          a continuous order book between traders. There&apos;s no house. The widget above streams
          live order book data and lets readers participate without ever leaving this article.
        </p>

        <div className="border-l-4 border-neutral-300 pl-4 italic text-neutral-600">
          &ldquo;The integration was a single iframe tag. The Polymarket widget brings live odds
          right into our editorial flow.&rdquo; — Hypothetical Product Lead, SportsNewsDaily
        </div>

        <p className="leading-relaxed text-neutral-700">
          Markets remain open through the resolution date. As more information enters the public
          domain, expect the price to converge toward the eventual outcome.
        </p>

        <footer className="border-t border-neutral-200 pt-6 text-xs text-neutral-500">
          This is a demonstration of an embeddable Polymarket widget. The host page is fake; the
          market data is real. Orders signed in the widget are not submitted.
        </footer>
      </article>
    </div>
  );
}
