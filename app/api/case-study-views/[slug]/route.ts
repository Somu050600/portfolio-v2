import { createCaseStudyViewHandler } from "@/lib/case-study-view-handler";
import { incrementCaseStudyView } from "@/lib/case-study-view-store";

const handleCaseStudyView = createCaseStudyViewHandler(incrementCaseStudyView);

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  return handleCaseStudyView(slug);
}
