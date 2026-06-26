import { createFileRoute } from "@tanstack/react-router";
import { StaticContentPage } from "@/components/StaticContentPage";
import { termsContent } from "@/data/content";
import { pageHead } from "@/seo";

export const Route = createFileRoute("/terms")({
  head: () => pageHead("Terms of service", termsContent.description),
  component: () => <StaticContentPage content={termsContent} />,
});
