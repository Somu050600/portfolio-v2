import { getCaseStudySlugs } from "./projects.config";

type IncrementCaseStudyView = (slug: string) => Promise<number>;
type ReportError = (error: unknown) => void;

export function createCaseStudyViewHandler(
  incrementView: IncrementCaseStudyView,
  reportError: ReportError = console.error,
): (slug: string) => Promise<Response> {
  const publishedSlugs = new Set(getCaseStudySlugs());

  return async (slug) => {
    if (!publishedSlugs.has(slug)) {
      return Response.json(
        { error: "Case study not found" },
        { status: 404 },
      );
    }

    try {
      const views = await incrementView(slug);
      return Response.json(
        { views },
        { headers: { "Cache-Control": "no-store" } },
      );
    } catch (error) {
      reportError(error);
      return Response.json(
        { error: "View count unavailable" },
        { status: 503 },
      );
    }
  };
}
