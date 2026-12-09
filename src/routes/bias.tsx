import { createFileRoute } from "@tanstack/react-router";
import { Workspace } from "@/features/verdict/workspace";

export const Route = createFileRoute("/bias")({
  head: () => ({
    meta: [
      { title: "Bias Check | VERDICT" },
      {
        name: "description",
        content:
          "Bias Check — evidence-based collaborative investment decisions for student investment clubs. Educational use only.",
      },
      { property: "og:title", content: "Bias Check | VERDICT" },
      {
        property: "og:description",
        content:
          "Bias Check — evidence-based collaborative investment decisions for student investment clubs. Educational use only.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
function Page() {
  return <Workspace section="Bias Check" />;
}
