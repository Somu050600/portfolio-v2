"use client";

import { useState } from "react";
import { CleanupGraph } from "@/components/thumbnail/treatments/DeadCodeCleanup";
import { cn } from "@/lib/utils";

const steps = [
  {
    label: "Module graph",
    heading: "Both pages look alive.",
    text: "Each page is an entry point with valid imports. Starting from every page keeps both branches, even when the product has retired one of them.",
  },
  {
    label: "Route analysis",
    heading: "Start from known live routes.",
    text: "Follow navigation from kept pages and their imports. With external entry points accounted for, the retired branch becomes a candidate for manual review.",
  },
  {
    label: "After review",
    heading: "Remove the route and its private modules.",
    text: "Verify consumers, preserve shared dependencies, then delete the retired branch. The live branch stays intact. Run types, the build, and knip again.",
  },
];

export default function DeadCodeDemo() {
  const [step, setStep] = useState(0);

  return (
    <div className="w-full max-w-lg overflow-hidden rounded-xl border border-thumb-border bg-thumb-bg">
      <div role="group" aria-label="Explore the cleanup" className="flex flex-wrap gap-1 border-b border-thumb-border p-2">
        {steps.map((item, index) => (
          <button
            key={item.label}
            type="button"
            aria-pressed={step === index}
            onClick={() => setStep(index)}
            className={cn(
              "min-h-10 flex-1 rounded-md px-2 py-2 font-mono text-[11px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-thumb-ink motion-reduce:transition-none",
              step === index
                ? "bg-white/10 text-thumb-ink"
                : "text-thumb-ink-dim hover:bg-white/5 hover:text-thumb-ink",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="mx-auto max-w-sm" aria-hidden="true">
        <CleanupGraph pruned={step === 2} highlight={step === 1} />
      </div>
      <div aria-live="polite" aria-atomic="true" className="min-h-36 border-t border-thumb-border p-4">
        <p className="text-sm font-medium text-thumb-ink">{steps[step].heading}</p>
        <p className="mt-2 text-sm leading-relaxed text-thumb-ink-dim">{steps[step].text}</p>
      </div>
    </div>
  );
}
