import { expect, test } from "bun:test";
import { createCaseStudyViewHandler } from "./case-study-view-handler";

test("increments and returns the counter for a published case study", async () => {
  const handler = createCaseStudyViewHandler(async (slug) =>
    slug === "design-system" ? 1_234 : 0,
  );

  const response = await handler("design-system");

  expect(response.status).toBe(200);
  expect(response.headers.get("cache-control")).toBe("no-store");
  expect(await response.json()).toEqual({ views: 1_234 });
});

test("rejects unknown slugs without calling the counter store", async () => {
  let calls = 0;
  const handler = createCaseStudyViewHandler(async () => {
    calls += 1;
    return 1;
  });

  const response = await handler("not-a-case-study");

  expect(response.status).toBe(404);
  expect(calls).toBe(0);
  expect(await response.json()).toEqual({ error: "Case study not found" });
});

test("returns a temporary failure when the counter store is unavailable", async () => {
  let loggedError: unknown;
  const handler = createCaseStudyViewHandler(
    async () => {
      throw new Error("database unavailable");
    },
    (error) => {
      loggedError = error;
    },
  );

  const response = await handler("design-system");

  expect(response.status).toBe(503);
  expect(await response.json()).toEqual({ error: "View count unavailable" });
  expect(loggedError).toBeInstanceOf(Error);
});
