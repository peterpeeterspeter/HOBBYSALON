"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Container } from "@/components/ui/container";

type ResumableProject = {
  entityType: string;
  entityId: string;
  source: { title: string };
};

/**
 * "Verder met je project" is per-visitor, and reading it on the server made the
 * homepage dynamic: one `getAuthUser()` in the page turned `revalidate = 300`
 * into a no-op and forced `no-store` on the busiest page of the site.
 *
 * The strip is empty for anonymous readers, which is almost everyone arriving
 * from a search result, so it hydrates after paint from the session endpoint.
 */
export function ResumableProjectStrip() {
  const [project, setProject] = useState<ResumableProject | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const response = await fetch("/api/profile/resumable-project", {
          cache: "no-store",
        });
        if (!response.ok) return;
        const payload = (await response.json()) as ResumableProject | null;
        if (!cancelled) setProject(payload);
      } catch {
        // No project is the correct fallback.
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  if (!project) return null;

  return (
    <Container className="py-5">
      <div className="flex flex-col gap-2 border-b border-[var(--border)] py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <div>
          <p className="text-[15px] font-semibold text-[var(--foreground)]">
            Verder met je project
          </p>
          <p className="mt-1 text-[15px] text-[var(--muted)]">
            {project.source.title}
          </p>
        </div>
        <Link
          href={`/profile/start/${project.entityType}/${project.entityId}`}
          className="inline-flex min-h-11 shrink-0 items-center font-bold text-[var(--accent)] underline underline-offset-4"
        >
          Ga verder
        </Link>
      </div>
    </Container>
  );
}
