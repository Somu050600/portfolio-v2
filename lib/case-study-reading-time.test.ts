import { expect, test } from "bun:test";
import type { CaseStudy } from "./projects.config";
import { estimateCaseStudyReadingTime } from "./case-study-reading-time";

const caseStudy: CaseStudy = {
  tagline: "A concise technical introduction",
  tags: ["ignored", "metadata"],
  hero: { accent: "blue" },
  glance: {
    problem: "A difficult problem",
    decision: "A deliberate decision",
    outcome: "A measurable outcome",
  },
  sections: [
    {
      id: "overview",
      heading: "How it works",
      blocks: [
        { type: "paragraph", text: "Paragraph words are counted." },
        { type: "callout", accent: "teal", text: "Callouts count too." },
        {
          type: "list",
          items: [
            { num: "01", title: "Named item", text: "List body copy." },
          ],
        },
        {
          type: "metrics",
          items: [{ value: "42%", label: "Faster delivery" }],
        },
        {
          type: "image",
          src: "/example.png",
          alt: "Ignored alternative text",
          caption: "Visible image caption",
        },
        { type: "demo", id: "example", caption: "Visible demo caption" },
        { type: "diagram", kind: "dual-render" },
        { type: "vtlab" },
      ],
    },
  ],
};

test("counts visible case-study prose while excluding tags and alternative text", () => {
  expect(estimateCaseStudyReadingTime(caseStudy, 10)).toEqual({
    minutes: 4,
    words: 37,
  });
});

test("returns at least one minute for an empty case study", () => {
  expect(
    estimateCaseStudyReadingTime(
      { tagline: "", tags: [], hero: { accent: "blue" }, sections: [] },
      225,
    ),
  ).toEqual({ minutes: 1, words: 0 });
});
