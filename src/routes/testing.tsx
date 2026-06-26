import { createFileRoute } from "@tanstack/react-router";
import { StaticContentPage } from "@/components/StaticContentPage";
import { testingContent } from "@/data/content";
import { pageHead } from "@/seo";

export const Route = createFileRoute("/testing")({
  head: () => pageHead("Testing & quality", testingContent.description),
  component: () => <StaticContentPage content={testingContent} />,
});
