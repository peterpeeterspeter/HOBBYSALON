import Link from "next/link";
import Image from "next/image";
import { ShoppingCart, Heart, ChevronDown, Search } from "lucide-react";
import { NavLink } from "@/components/shared/NavLink";
import { HeaderAccount } from "@/components/shared/HeaderAccount";
import { isNlMarketEnabled } from "@/lib/markets/config";
import { getRequestMarket } from "@/lib/markets/request";
import { MarketCountrySwitch } from "@/components/shared/MarketCountrySwitch";
import { logoutAction } from "@/app/actions/auth";
import { STATIC_LINKS } from "@/config/nav";

/**
 * The header is deliberately free of per-user server data. Reading the session
 * here made every page dynamic, including the 1,800+ article pages that search
 * and answer engines fetch. Signed-in chrome hydrates from /api/session/header.
 */
export async function Header() {
  const showMarketSwitch = isNlMarketEnabled();
  const marketResolution = showMarketSwitch ? await getRequestMarket() : null;

  const navLinkClass =
    "inline-flex min-h-11 items-center gap-1 rounded-md px-3 py-2 text-[15px] font-medium text-[var(--foreground)] transition-colors hover:bg-[var(--background)] hover:text-[var(--accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]";
  const iconBtnClass =
    "inline-flex min-h-11 min-w-11 items-center justify-center rounded-md text-[var(--foreground)] transition-colors hover:bg-[var(--background)] hover:text-[var(--accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]";
  const mobileLinkClass =
    "block min-h-11 rounded-md px-4 py-3 text-[var(--foreground)] transition-colors hover:bg-[var(--background)] hover:text-[var(--accent)]";

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-[var(--card)] shadow-[var(--shadow-sm)]">
      <a href="#main-content" className="skip-link">
        Ga naar inhoud
      </a>

      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2 sm:flex-nowrap sm:gap-6 2xl:max-w-[1536px]">
        <Link
          href="/"
          className="shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          aria-label="Hobbysalon - ga naar home"
        >
          <Image
            src="/logo.png"
            alt="Hobbysalon"
            width={168}
            height={112}
            className="h-10 w-auto object-contain md:h-11"
            priority
          />
        </Link>

        <div className="min-w-0 flex-1">
          <form
            action="/zoeken"
            method="GET"
            role="search"
            className="max-w-[480px]"
          >
            <div className="relative">
              <Search
                size={18}
                aria-hidden
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"
              />
              <input
                type="search"
                name="q"
                placeholder="Zoek workshops, materialen, makers…"
                aria-label="Zoek overal op Hobbysalon"
                className="min-h-11 w-full rounded-full border-[1.5px] border-[var(--border)] bg-[var(--background)] pl-10 pr-4 text-[15px] text-[var(--foreground)] outline-none transition-colors focus:border-[var(--accent)]"
              />
            </div>
          </form>
        </div>

        <nav
          className="hidden items-center gap-0.5 2xl:flex"
          aria-label="Hoofdnavigatie"
        >
          <ContentDropdown navLinkClass={navLinkClass} />
          {STATIC_LINKS.main.map((link) => (
            <NavLink key={link.href} href={link.href} className={navLinkClass}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex w-full flex-wrap items-center justify-end gap-1 sm:w-auto sm:shrink-0 sm:flex-nowrap sm:gap-2">
          {showMarketSwitch && marketResolution ? (
            <MarketCountrySwitch currentCode={marketResolution.market.marketCode} enabled={showMarketSwitch} />
          ) : null}
          <Link href="/cart" className={iconBtnClass} aria-label="Winkelwagen">
            <ShoppingCart size={20} aria-hidden />
          </Link>
          <Link
            href="/favorites"
            className={`${iconBtnClass} hidden lg:inline-flex`}
            aria-label="Favorieten"
          >
            <Heart size={20} aria-hidden />
          </Link>
          <HeaderAccount
            logoutAction={logoutAction}
            mobileLinkClass={mobileLinkClass}
            iconBtnClass={iconBtnClass}
          />
        </div>
      </div>
    </header>
  );
}

function ContentDropdown({ navLinkClass }: { navLinkClass: string }) {
  return (
    <details className="group relative">
      <summary
        className={`${navLinkClass} list-none cursor-pointer [&::-webkit-details-marker]:hidden`}
      >
        Inspiratie
        <ChevronDown
          size={16}
          aria-hidden
          className="ml-0.5 transition-transform group-open:rotate-180"
        />
      </summary>
      <div className="absolute left-0 top-full z-50 mt-2 min-w-[220px] rounded-lg border border-[var(--border)] bg-[var(--card)] p-2 shadow-[var(--shadow-md)]">
        <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
          Inspiratie
        </p>
        <div className="flex flex-col gap-0.5">
          {STATIC_LINKS.inspiratie.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="inline-flex min-h-11 items-center rounded-md px-3 text-[15px] font-medium text-[var(--foreground)] hover:bg-[var(--section-highlight)]"
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </details>
  );
}
