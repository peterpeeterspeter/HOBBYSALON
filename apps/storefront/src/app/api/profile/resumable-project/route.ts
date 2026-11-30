import { getAuthUser } from "@/lib/auth/session";
import { listResumableSavedProjects } from "@/lib/profile/resumable-saved-project-service";

/**
 * The homepage strip "Verder met je project" is per-visitor. Serving it from
 * here keeps the homepage cacheable for the anonymous majority.
 */
export async function GET() {
  const noStore = { "Cache-Control": "private, no-store" };
  const user = await getAuthUser();
  if (!user?.id) return Response.json(null, { headers: noStore });

  try {
    const [project] = await listResumableSavedProjects(user.id);
    return Response.json(project ?? null, { headers: noStore });
  } catch {
    return Response.json(null, { headers: noStore });
  }
}
