import { createFileRoute } from "@tanstack/react-router";
import { StaticContentPage } from "@/components/StaticContentPage";
import { shippingContent } from "@/data/content";
import { pageHead } from "@/seo";

export const Route = createFileRoute("/shipping")({
  head: () => pageHead("Shipping & returns", shippingContent.description),
  component: () => <StaticContentPage content={shippingContent} />,
});
