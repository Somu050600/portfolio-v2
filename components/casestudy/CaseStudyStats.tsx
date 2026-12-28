"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { caseStudyMono } from "./case-study-classes";

type CaseStudyStatsProps = {
  slug: string;
  minutes: number;
};

type ViewResult = { slug: string; views: number | null };

export type CaseStudyViewFetcher = (
  input: string,
  init?: RequestInit,
) => Promise<Response>;

export async function requestCaseStudyView(
  slug: string,
  fetcher: CaseStudyViewFetcher = fetch,
  signal?: AbortSignal,
): Promise<number | null> {
  try {
    const response = await fetcher(
      `/api/case-study-views/${encodeURIComponent(slug)}`,
      {
        method: "POST",
        cache: "no-store",
        signal,
      },
    );
    if (!response.ok) return null;

    const payload: unknown = await response.json();
    if (
      !payload ||
      typeof payload !== "object" ||
      !("views" in payload) ||
      !Number.isSafeInteger(payload.views) ||
      (payload.views as number) < 0
    ) {
      return null;
    }

    return payload.views as number;
  } catch {
    return null;
  }
}

export default function CaseStudyStats({
  slug,
  minutes,
}: CaseStudyStatsProps) {
  const [viewResult, setViewResult] = useState<ViewResult | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    void requestCaseStudyView(slug, fetch, controller.signal).then((views) => {
      if (controller.signal.aborted) return;
      setViewResult({ slug, views });
    });

    return () => controller.abort();
  }, [slug]);

  const views = viewResult?.slug === slug ? viewResult.views : undefined;

  return (
    <p
      data-case-study-stats
      aria-live="polite"
      className={cn(
        caseStudyMono,
        "text-metadata leading-normal font-normal text-ink-faint tabular-nums",
      )}
    >
      <span>{minutes} min read</span>
      {views !== null && (
        <>
          <span aria-hidden> · </span>
          {views === undefined ? (
            <span>
              <span aria-hidden>— views</span>
              <span className="sr-only">Loading view count</span>
            </span>
          ) : (
            <span>
              {new Intl.NumberFormat("en-US").format(views)}{" "}
              {views === 1 ? "view" : "views"}
            </span>
          )}
        </>
      )}
    </p>
  );
}
