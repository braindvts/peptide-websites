import { createFileRoute } from "@tanstack/react-router";
import { StaticContentPage } from "@/components/StaticContentPage";
import { privacyContent } from "@/data/content";
import { pageHead } from "@/seo";

export const Route = createFileRoute("/privacy")({
  head: () => pageHead("Privacy policy", privacyContent.description),
  component: () => <StaticContentPage content={privacyContent} />,
});
