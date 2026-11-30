import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";
import { MARKETS } from "@/lib/markets/config";

/**
 * The public tree renders the same chrome for every visitor. The header used
 * to resolve the market from the host header, which made every page that
 * renders it dynamic and forced `no-store` on the whole public site.
 *
 * The market now comes from the host through a resolver the edge fills in once
 * (see `resolveMarketFromHost`), not from a per-request `headers()` read in a
 * layout. Anonymous readers — nearly all search and answer-engine traffic — see
 * prerendered HTML; the signed-in parts hydrate client-side.
 */
export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col" suppressHydrationWarning>
      <Header marketCode={MARKETS.BE.marketCode} />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  );
}
