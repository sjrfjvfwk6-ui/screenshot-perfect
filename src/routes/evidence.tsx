import { createFileRoute } from "@tanstack/react-router";
import { Workspace } from "@/features/verdict/workspace";

export const Route = createFileRoute("/evidence")({
  head: () => ({
    meta: [
      { title: "Evidence Room | VERDICT" },
      {
        name: "description",
        content:
          "Evidence Room — evidence-based collaborative investment decisions for student investment clubs. Educational use only.",
      },
      { property: "og:title", content: "Evidence Room | VERDICT" },
      {
        property: "og:description",
        content:
          "Evidence Room — evidence-based collaborative investment decisions for student investment clubs. Educational use only.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
function Page() {
  return <Workspace section="Evidence Room" />;
}
