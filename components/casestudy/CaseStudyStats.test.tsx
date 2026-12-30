import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import CaseStudyStats, {
  type CaseStudyViewFetcher,
  requestCaseStudyView,
} from "./CaseStudyStats";

test("posts one page view and returns the updated count", async () => {
  const fetcher: CaseStudyViewFetcher = async (input, init) => {
    expect(input).toBe("/api/case-study-views/design-system");
    expect(init).toMatchObject({ method: "POST", cache: "no-store" });
    return Response.json({ views: 1_234 });
  };

  expect(await requestCaseStudyView("design-system", fetcher)).toBe(1_234);
});

test("ignores unsuccessful or malformed counter responses", async () => {
  const failed: CaseStudyViewFetcher = async () =>
    Response.json({ error: "unavailable" }, { status: 503 });
  const malformed: CaseStudyViewFetcher = async () =>
    Response.json({ views: "many" });

  expect(await requestCaseStudyView("design-system", failed)).toBeNull();
  expect(await requestCaseStudyView("design-system", malformed)).toBeNull();
});

test("renders reading time immediately while the view count loads", () => {
  const markup = renderToStaticMarkup(
    <CaseStudyStats slug="design-system" minutes={4} />,
  );

  expect(markup).toContain("4 min read");
  expect(markup).toContain("Loading view count");
  expect(markup).toContain("— views");
});
