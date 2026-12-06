import { getAuthUser } from "@/lib/auth/session";
import { getCreatorByUserId } from "@/lib/platform/queries/creators";
import { getUserRegistrationContext } from "@/lib/platform/queries/user-registration";
import { resolveDashboardCapabilities } from "@/lib/auth/dashboard-access";
import { resolveAanbodNav } from "@/config/nav";
import { resolveClientDisplayName } from "@/components/shared/HeaderAccount";

/**
 * Header account payload for the client. Kept out of the RSC tree so pages
 * that include the header stay cacheable; see HeaderAccount for the reasoning.
 */
export async function GET() {
  const user = await getAuthUser();
  if (!user) {
    return Response.json(null, {
      headers: { "Cache-Control": "private, no-store" },
    });
  }

  const displayName = resolveClientDisplayName({
    user_metadata: user.user_metadata as Record<string, unknown> | null,
    email: user.email ?? null,
  });

  let aanbodNav: { href: string; label: string } | null = null;
  try {
    const [creator, registrationContext] = await Promise.all([
      getCreatorByUserId(user.id),
      getUserRegistrationContext(user.id),
    ]);
    const caps = resolveDashboardCapabilities({
      registrationContext,
      creatorTypes: creator?.creator_types,
      hasCreatorProfile: Boolean(creator),
    });
    aanbodNav = resolveAanbodNav({
      hasCreatorProfile: Boolean(creator),
      hasOfferIntent: caps.hasOfferIntent,
      hasMerchantAccess: caps.canViewVendorPortalNav,
    });
  } catch {
    aanbodNav = null;
  }

  return Response.json(
    { displayName, aanbodNav },
    { headers: { "Cache-Control": "private, no-store" } }
  );
}
