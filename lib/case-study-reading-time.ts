import type { Block, CaseStudy } from "./projects.config";

export const CASE_STUDY_WORDS_PER_MINUTE = 225;

const countWords = (text: string | undefined): number =>
  text?.match(/[\p{L}\p{N}]+(?:[’'.-][\p{L}\p{N}]+)*/gu)?.length ?? 0;

function countBlockWords(block: Block): number {
  switch (block.type) {
    case "paragraph":
    case "callout":
      return countWords(block.text);
    case "image":
    case "demo":
      return countWords(block.caption);
    case "list":
      return block.items.reduce(
        (total, item) =>
          total + countWords(item.title) + countWords(item.text),
        0,
      );
    case "metrics":
      return block.items.reduce(
        (total, item) =>
          total + countWords(item.value) + countWords(item.label),
        0,
      );
    case "diagram":
    case "vtlab":
      return 0;
  }
}

export function estimateCaseStudyReadingTime(
  caseStudy: CaseStudy,
  wordsPerMinute = CASE_STUDY_WORDS_PER_MINUTE,
): { minutes: number; words: number } {
  const glanceWords = caseStudy.glance
    ? countWords(caseStudy.glance.problem) +
      countWords(caseStudy.glance.decision) +
      countWords(caseStudy.glance.outcome)
    : 0;
  const sectionWords = caseStudy.sections.reduce(
    (total, section) =>
      total +
      countWords(section.heading) +
      section.blocks.reduce(
        (blockTotal, block) => blockTotal + countBlockWords(block),
        0,
      ),
    0,
  );
  const words = countWords(caseStudy.tagline) + glanceWords + sectionWords;

  return {
    words,
    minutes: Math.max(1, Math.ceil(words / wordsPerMinute)),
  };
}
