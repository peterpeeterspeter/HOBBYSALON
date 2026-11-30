"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { MobileMenu } from "@/components/shared/MobileMenu";
import { ProfileDropdown } from "@/components/shared/ProfileDropdown";
import { resolveHeaderDisplayName } from "@/lib/auth/header-display-name";
import { resolveAanbodNav, STATIC_LINKS } from "@/config/nav";

type SignedInAccount = {
  displayName: string | null;
  aanbodNav: { href: string; label: string } | null;
};

type HeaderAccountProps = {
  logoutAction: () => void | Promise<void>;
  mobileLinkClass: string;
  iconBtnClass: string;
};

/**
 * The header used to read the session on the server. That single `cookies()`
 * call made every page — including all 1,818 article pages and the marketing
 * pages answer engines cite — render per request, so nothing could be cached
 * at the edge.
 *
 * Signed-in chrome now resolves after hydration from /api/session/header.
 * Anonymous readers, which is nearly all search and answer-engine traffic,
 * see the same markup the server rendered.
 */
export function HeaderAccount({
  logoutAction,
  mobileLinkClass,
  iconBtnClass,
}: HeaderAccountProps) {
  const [account, setAccount] = useState<SignedInAccount | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const response = await fetch("/api/session/header", {
          cache: "no-store",
        });
        if (!response.ok) return;
        const payload = (await response.json()) as SignedInAccount | null;
        if (!cancelled) setAccount(payload);
      } catch {
        // Anonymous chrome is the correct fallback.
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const signedIn = Boolean(account);

  return (
    <>
      <div className="flex items-center gap-2">
        {signedIn ? (
          <ProfileDropdown
            displayName={account?.displayName ?? null}
            logoutAction={logoutAction}
            aanbodNav={account?.aanbodNav ?? null}
          />
        ) : (
          <div className="hidden items-center gap-2 lg:flex">
            <Link
              href="/login"
              className={buttonVariants({ variant: "secondary", size: "md" })}
            >
              Aanmelden
            </Link>
            <Link
              href="/register"
              className={buttonVariants({ variant: "primary", size: "md" })}
            >
              Registreren
            </Link>
          </div>
        )}
      </div>
      <MobileMenu
        mainLinks={[...STATIC_LINKS.main]}
        inspiratieLinks={[...STATIC_LINKS.inspiratie]}
        user={signedIn}
        aanbodNav={account?.aanbodNav ?? null}
        mobileLinkClass={mobileLinkClass}
        iconBtnClass={iconBtnClass}
      />
    </>
  );
}

export function resolveClientDisplayName(user: {
  user_metadata?: Record<string, unknown> | null;
  email?: string | null;
}): string | null {
  const meta = user.user_metadata ?? {};
  return resolveHeaderDisplayName({
    fullName:
      typeof meta.full_name === "string"
        ? meta.full_name
        : typeof meta.fullName === "string"
          ? meta.fullName
          : null,
    name: typeof meta.name === "string" ? meta.name : null,
    email: user.email ?? null,
  });
}

export { resolveAanbodNav };
