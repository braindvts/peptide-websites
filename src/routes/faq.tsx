import { createFileRoute } from "@tanstack/react-router";
import { StaticContentPage } from "@/components/StaticContentPage";
import { faqContent } from "@/data/content";
import { pageHead } from "@/seo";

export const Route = createFileRoute("/faq")({
  head: () => pageHead("FAQ", faqContent.description),
  component: () => <StaticContentPage content={faqContent} />,
});
